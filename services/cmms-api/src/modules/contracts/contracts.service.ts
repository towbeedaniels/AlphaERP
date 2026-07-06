import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual, Between } from 'typeorm';
import { Contract, ContractStatus, SLARule, Milestone, PenaltyRule } from '../../database/entities/contract.entity';

@Injectable()
export class ContractsService {
  private readonly logger = new Logger(ContractsService.name);

  constructor(
    @InjectRepository(Contract)
    private contractRepo: Repository<Contract>,
  ) {}

  async create(dto: Partial<Contract>): Promise<Contract> {
    if (!dto.tenantId) throw new BadRequestException('tenantId is required');
    const contract = this.contractRepo.create({
      ...dto,
      contractNumber: await this.generateContractNumber(dto.tenantId),
      status: ContractStatus.DRAFT,
    });
    return this.contractRepo.save(contract);
  }

  async findAll(tenantId: string, query: {
    status?: ContractStatus;
    clientId?: string;
    contractType?: string;
    activeOnly?: boolean;
    expiringSoon?: number;
    page?: number;
    limit?: number;
  }) {
    const qb = this.contractRepo.createQueryBuilder('c').where('c.tenantId = :tenantId', { tenantId });

    if (query.status) qb.andWhere('c.status = :status', { status: query.status });
    if (query.clientId) qb.andWhere('c.clientId = :clientId', { clientId: query.clientId });
    if (query.contractType) qb.andWhere('c.contractType = :contractType', { contractType: query.contractType });
    if (query.activeOnly) qb.andWhere('c.status = :active', { active: ContractStatus.ACTIVE });
    if (query.expiringSoon) {
      const future = new Date();
      future.setDate(future.getDate() + query.expiringSoon);
      qb.andWhere('c.endDate BETWEEN :now AND :future', { now: new Date(), future });
    }

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('c.createdAt', 'DESC').skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string): Promise<Contract> {
    const contract = await this.contractRepo.findOne({ where: { id, tenantId } });
    if (!contract) throw new NotFoundException('Contract not found');
    return contract;
  }

  async update(tenantId: string, id: string, dto: Partial<Contract>): Promise<Contract> {
    const contract = await this.findOne(tenantId, id);
    Object.assign(contract, dto);
    return this.contractRepo.save(contract);
  }

  async activate(tenantId: string, id: string, approvedBy: string): Promise<Contract> {
    const contract = await this.findOne(tenantId, id);
    if (contract.status !== ContractStatus.PENDING_APPROVAL && contract.status !== ContractStatus.DRAFT) {
      throw new BadRequestException(`Cannot activate contract in status ${contract.status}`);
    }
    contract.status = ContractStatus.ACTIVE;
    contract.approvedBy = approvedBy;
    contract.approvedAt = new Date();
    contract.updatedBy = approvedBy;
    return this.contractRepo.save(contract);
  }

  async suspend(tenantId: string, id: string, reason: string, userId: string): Promise<Contract> {
    const contract = await this.findOne(tenantId, id);
    contract.status = ContractStatus.SUSPENDED;
    contract.metadata = { ...contract.metadata, suspensionReason: reason, suspendedBy: userId, suspendedAt: new Date().toISOString() };
    contract.updatedBy = userId;
    return this.contractRepo.save(contract);
  }

  async terminate(tenantId: string, id: string, reason: string, userId: string): Promise<Contract> {
    const contract = await this.findOne(tenantId, id);
    contract.status = ContractStatus.TERMINATED;
    contract.terminationReason = reason;
    contract.updatedBy = userId;
    return this.contractRepo.save(contract);
  }

  // ========== SLA ==========

  async checkSLA(tenantId: string, contractId: string, priority: string, elapsedMinutes: number) {
    const contract = await this.findOne(tenantId, contractId);
    if (!contract.slaRules || contract.slaRules.length === 0) {
      return { breached: false };
    }

    const slaRule = contract.slaRules.find(r => r.priority === priority);
    if (!slaRule) return { breached: false };

    const breaches: string[] = [];
    const penalties: number[] = [];

    if (elapsedMinutes > slaRule.responseTimeMinutes && slaRule.responseTimeMinutes > 0) {
      breaches.push(`Response time SLA breached: ${elapsedMinutes}min > ${slaRule.responseTimeMinutes}min`);
    }

    if (elapsedMinutes > slaRule.resolutionTimeMinutes && slaRule.resolutionTimeMinutes > 0) {
      breaches.push(`Resolution time SLA breached: ${elapsedMinutes}min > ${slaRule.resolutionTimeMinutes}min`);
    }

    if (breaches.length > 0 && contract.penaltyRules) {
      for (const rule of contract.penaltyRules) {
        if (rule.condition === 'sla_breach') {
          if (rule.penaltyType === 'credit_percent') {
            const credit = contract.contractValue * (rule.penaltyValue / 100);
            penalties.push(credit);
          } else if (rule.penaltyType === 'credit_fixed') {
            penalties.push(rule.penaltyValue);
          }
        }
      }
    }

    return {
      breached: breaches.length > 0,
      breaches,
      totalPenalty: penalties.reduce((s, p) => s + p, 0),
      slaRule,
    };
  }

  async updateMilestone(tenantId: string, contractId: string, milestoneName: string, status: string, completedBy?: string) {
    const contract = await this.findOne(tenantId, contractId);
    const milestones = contract.milestones as Milestone[] || [];
    const milestone = milestones.find(m => m.name === milestoneName);
    if (!milestone) throw new NotFoundException(`Milestone "${milestoneName}" not found`);

    milestone.status = status as any;
    if (status === 'completed') {
      milestone.completionDate = new Date();
    }
    contract.updatedBy = completedBy || contract.updatedBy;
    return this.contractRepo.save(contract);
  }

  // ========== INVOICE GENERATION HELPERS ==========

  async getContractsDueForInvoicing(tenantId: string, billingDate: Date) {
    const dayOfMonth = billingDate.getDate();
    return this.contractRepo.find({
      where: {
        tenantId,
        status: ContractStatus.ACTIVE,
        dayOfMonth,
        startDate: LessThanOrEqual(billingDate),
        endDate: MoreThanOrEqual(billingDate),
      },
    });
  }

  async getContractValuePeriod(contract: Contract, from: Date, to: Date): Promise<number> {
    switch (contract.contractType) {
      case 'fixed_price':
      case 'lump_sum':
        return this.prorateValue(contract.contractValue, contract.startDate, contract.endDate, from, to);
      case 'time_materials':
        return 0; // computed from actual hours/materials
      case 'per_visit':
        return 0; // computed from actual visits
      case 'managed_service':
        return contract.contractValue / this.getPeriodsPerYear(contract.billingFrequency);
      default:
        return 0;
    }
  }

  private prorateValue(totalValue: number, start: Date, end: Date, from: Date, to: Date): number {
    const totalDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
    if (totalDays <= 0) return 0;
    const daysInPeriod = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
    return Math.round((totalValue * (daysInPeriod / totalDays)) * 100) / 100;
  }

  private getPeriodsPerYear(frequency: string): number {
    switch (frequency) {
      case 'weekly': return 52;
      case 'monthly': return 12;
      case 'quarterly': return 4;
      case 'semi_annual': return 2;
      case 'annual': return 1;
      default: return 12;
    }
  }

  private async generateContractNumber(tenantId: string): Promise<string> {
    const count = await this.contractRepo.count({ where: { tenantId } });
    return `CTR-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  }
}
