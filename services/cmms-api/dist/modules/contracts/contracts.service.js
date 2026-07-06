"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ContractsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContractsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const contract_entity_1 = require("../../database/entities/contract.entity");
let ContractsService = ContractsService_1 = class ContractsService {
    constructor(contractRepo) {
        this.contractRepo = contractRepo;
        this.logger = new common_1.Logger(ContractsService_1.name);
    }
    async create(dto) {
        if (!dto.tenantId)
            throw new common_1.BadRequestException('tenantId is required');
        const contract = this.contractRepo.create({
            ...dto,
            contractNumber: await this.generateContractNumber(dto.tenantId),
            status: contract_entity_1.ContractStatus.DRAFT,
        });
        return this.contractRepo.save(contract);
    }
    async findAll(tenantId, query) {
        const qb = this.contractRepo.createQueryBuilder('c').where('c.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('c.status = :status', { status: query.status });
        if (query.clientId)
            qb.andWhere('c.clientId = :clientId', { clientId: query.clientId });
        if (query.contractType)
            qb.andWhere('c.contractType = :contractType', { contractType: query.contractType });
        if (query.activeOnly)
            qb.andWhere('c.status = :active', { active: contract_entity_1.ContractStatus.ACTIVE });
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
    async findOne(tenantId, id) {
        const contract = await this.contractRepo.findOne({ where: { id, tenantId } });
        if (!contract)
            throw new common_1.NotFoundException('Contract not found');
        return contract;
    }
    async update(tenantId, id, dto) {
        const contract = await this.findOne(tenantId, id);
        Object.assign(contract, dto);
        return this.contractRepo.save(contract);
    }
    async activate(tenantId, id, approvedBy) {
        const contract = await this.findOne(tenantId, id);
        if (contract.status !== contract_entity_1.ContractStatus.PENDING_APPROVAL && contract.status !== contract_entity_1.ContractStatus.DRAFT) {
            throw new common_1.BadRequestException(`Cannot activate contract in status ${contract.status}`);
        }
        contract.status = contract_entity_1.ContractStatus.ACTIVE;
        contract.approvedBy = approvedBy;
        contract.approvedAt = new Date();
        contract.updatedBy = approvedBy;
        return this.contractRepo.save(contract);
    }
    async suspend(tenantId, id, reason, userId) {
        const contract = await this.findOne(tenantId, id);
        contract.status = contract_entity_1.ContractStatus.SUSPENDED;
        contract.metadata = { ...contract.metadata, suspensionReason: reason, suspendedBy: userId, suspendedAt: new Date().toISOString() };
        contract.updatedBy = userId;
        return this.contractRepo.save(contract);
    }
    async terminate(tenantId, id, reason, userId) {
        const contract = await this.findOne(tenantId, id);
        contract.status = contract_entity_1.ContractStatus.TERMINATED;
        contract.terminationReason = reason;
        contract.updatedBy = userId;
        return this.contractRepo.save(contract);
    }
    // ========== SLA ==========
    async checkSLA(tenantId, contractId, priority, elapsedMinutes) {
        const contract = await this.findOne(tenantId, contractId);
        if (!contract.slaRules || contract.slaRules.length === 0) {
            return { breached: false };
        }
        const slaRule = contract.slaRules.find(r => r.priority === priority);
        if (!slaRule)
            return { breached: false };
        const breaches = [];
        const penalties = [];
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
                    }
                    else if (rule.penaltyType === 'credit_fixed') {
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
    async updateMilestone(tenantId, contractId, milestoneName, status, completedBy) {
        const contract = await this.findOne(tenantId, contractId);
        const milestones = contract.milestones || [];
        const milestone = milestones.find(m => m.name === milestoneName);
        if (!milestone)
            throw new common_1.NotFoundException(`Milestone "${milestoneName}" not found`);
        milestone.status = status;
        if (status === 'completed') {
            milestone.completionDate = new Date();
        }
        contract.updatedBy = completedBy || contract.updatedBy;
        return this.contractRepo.save(contract);
    }
    // ========== INVOICE GENERATION HELPERS ==========
    async getContractsDueForInvoicing(tenantId, billingDate) {
        const dayOfMonth = billingDate.getDate();
        return this.contractRepo.find({
            where: {
                tenantId,
                status: contract_entity_1.ContractStatus.ACTIVE,
                dayOfMonth,
                startDate: (0, typeorm_2.LessThanOrEqual)(billingDate),
                endDate: (0, typeorm_2.MoreThanOrEqual)(billingDate),
            },
        });
    }
    async getContractValuePeriod(contract, from, to) {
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
    prorateValue(totalValue, start, end, from, to) {
        const totalDays = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
        if (totalDays <= 0)
            return 0;
        const daysInPeriod = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
        return Math.round((totalValue * (daysInPeriod / totalDays)) * 100) / 100;
    }
    getPeriodsPerYear(frequency) {
        switch (frequency) {
            case 'weekly': return 52;
            case 'monthly': return 12;
            case 'quarterly': return 4;
            case 'semi_annual': return 2;
            case 'annual': return 1;
            default: return 12;
        }
    }
    async generateContractNumber(tenantId) {
        const count = await this.contractRepo.count({ where: { tenantId } });
        return `CTR-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
    }
};
exports.ContractsService = ContractsService;
exports.ContractsService = ContractsService = ContractsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(contract_entity_1.Contract)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ContractsService);
//# sourceMappingURL=contracts.service.js.map