import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { WorkOrder, WorkOrderStatus } from '../../database/entities/work-order.entity';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { TimelineService } from '../timeline/timeline.service';
import { TimelineAction } from '../../database/entities/document-timeline.entity';

@Injectable()
export class WorkOrdersService {
  constructor(
    @InjectRepository(WorkOrder)
    private woRepository: Repository<WorkOrder>,
    @InjectQueue('work-orders')
    private woQueue: Queue,
    private notificationsService: NotificationsService,
    private timelineService: TimelineService,
  ) {}

  async create(dto: CreateWorkOrderDto): Promise<WorkOrder> {
    const wo = this.woRepository.create({
      ...dto,
      woNumber: await this.generateWoNumber(dto.tenantId),
      status: WorkOrderStatus.DRAFT,
    });
    return this.woRepository.save(wo);
  }

  async findAll(tenantId: string, query: {
    status?: WorkOrderStatus;
    siteId?: string;
    clientId?: string;
    assetId?: string;
    assignedTo?: string;
    type?: string;
    priority?: string;
    fromDate?: Date;
    toDate?: Date;
    isInvoiced?: boolean;
    isVendorValidated?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: WorkOrder[]; total: number; page: number; limit: number }> {
    const qb = this.woRepository.createQueryBuilder('wo')
      .where('wo.tenantId = :tenantId', { tenantId });

    if (query.status) qb.andWhere('wo.status = :status', { status: query.status });
    if (query.siteId) qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
    if (query.clientId) qb.andWhere('wo.clientId = :clientId', { clientId: query.clientId });
    if (query.assetId) qb.andWhere('wo.assetId = :assetId', { assetId: query.assetId });
    if (query.assignedTo) qb.andWhere('wo.assignedTo = :assignedTo', { assignedTo: query.assignedTo });
    if (query.type) qb.andWhere('wo.type = :type', { type: query.type });
    if (query.priority) qb.andWhere('wo.priority = :priority', { priority: query.priority });
    if (query.fromDate) qb.andWhere('wo.createdAt >= :fromDate', { fromDate: query.fromDate });
    if (query.toDate) qb.andWhere('wo.createdAt <= :toDate', { toDate: query.toDate });
    if (query.isInvoiced !== undefined) qb.andWhere('wo.isInvoiced = :isInvoiced', { isInvoiced: query.isInvoiced });
    if (query.isVendorValidated !== undefined) qb.andWhere('wo.isVendorValidated = :isVendorValidated', { isVendorValidated: query.isVendorValidated });

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    qb.orderBy('wo.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string): Promise<WorkOrder> {
    const wo = await this.woRepository.findOne({
      where: { id, tenantId },
    });
    if (!wo) throw new NotFoundException('Work order not found');
    return wo;
  }

  async update(tenantId: string, id: string, dto: UpdateWorkOrderDto): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    Object.assign(wo, { ...dto });
    return this.woRepository.save(wo);
  }

  async assign(tenantId: string, id: string, assignedTo: string, assignedTeam?: string): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    wo.status = WorkOrderStatus.ASSIGNED;
    wo.assignedTo = assignedTo;
    wo.assignedTeam = assignedTeam || wo.assignedTeam;
    wo.updatedBy = assignedTo;
    return this.woRepository.save(wo);
  }

  async startWork(tenantId: string, id: string, userId: string): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    wo.status = WorkOrderStatus.IN_PROGRESS;
    wo.startedAt = new Date();
    wo.updatedBy = userId;
    return this.woRepository.save(wo);
  }

  async complete(tenantId: string, id: string, dto: CompleteWorkOrderDto): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    wo.status = WorkOrderStatus.PENDING_APPROVAL;
    wo.completedAt = new Date();
    wo.resolutionNotes = dto.resolutionNotes || '';
    wo.actualLaborHours = Number(dto.actualLaborHours ?? wo.actualLaborHours) || 0;
    wo.laborCost = Number(dto.laborCost ?? wo.laborCost) || 0;
    wo.partsCost = Number(dto.partsCost ?? wo.partsCost) || 0;
    wo.subconCost = Number(dto.subconCost ?? wo.subconCost) || 0;
    wo.otherCost = Number(dto.otherCost ?? wo.otherCost) || 0;
    wo.totalCost = wo.laborCost + wo.partsCost + wo.subconCost + wo.otherCost;
    if (dto.checklist) wo.checklist = dto.checklist;
    if (dto.signature) wo.signature = dto.signature;
    if (dto.photos) wo.photos = dto.photos;
    wo.causeCategory = dto.causeCategory || wo.causeCategory;
    wo.failureCode = dto.failureCode || wo.failureCode;
    wo.downtimeMinutes = Number(dto.downtimeMinutes ?? wo.downtimeMinutes) || 0;
    wo.completedBy = dto.completedBy || '';
    wo.updatedBy = dto.completedBy || '';
    return this.woRepository.save(wo);
  }

  async approve(tenantId: string, id: string, approvedBy: string, actorName?: string): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    if (wo.status !== WorkOrderStatus.PENDING_APPROVAL) {
      throw new BadRequestException(`Work order cannot be approved from status "${wo.status}"`);
    }
    const oldStatus = wo.status;
    wo.status = WorkOrderStatus.COMPLETED;
    wo.approvedBy = approvedBy;
    wo.approvedAt = new Date();
    wo.updatedBy = approvedBy;
    const saved = await this.woRepository.save(wo);

    await this.timelineService.add({
      tenantId,
      entityType: 'work_order' as any,
      entityId: wo.id,
      action: TimelineAction.APPROVED,
      actorId: approvedBy,
      actorName,
      oldStatus,
      newStatus: WorkOrderStatus.COMPLETED,
      comment: 'Work order approved',
    });

    await this.notificationsService.notifyWOReadyForValidation(tenantId, wo.woNumber);

    return saved;
  }

  async cancel(tenantId: string, id: string, reason: string, userId: string): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    wo.status = WorkOrderStatus.CANCELLED;
    wo.resolutionNotes = `Cancelled: ${reason}`;
    wo.updatedBy = userId;
    return this.woRepository.save(wo);
  }

  async markVendorValidated(tenantId: string, id: string, validatedBy: string, actorName?: string): Promise<WorkOrder> {
    const wo = await this.findOne(tenantId, id);
    if (wo.status !== WorkOrderStatus.COMPLETED) {
      throw new BadRequestException(`Only completed work orders can be vendor-validated. Current status: "${wo.status}"`);
    }
    if (wo.isInvoiced) {
      throw new BadRequestException('Cannot vendor-validate an already-invoiced work order');
    }
    wo.isVendorValidated = true;
    wo.vendorValidatedBy = validatedBy;
    wo.vendorValidatedAt = new Date();
    wo.updatedBy = validatedBy;
    const saved = await this.woRepository.save(wo);

    await this.timelineService.add({
      tenantId,
      entityType: 'work_order' as any,
      entityId: wo.id,
      action: TimelineAction.VENDOR_VALIDATED,
      actorId: validatedBy,
      actorName,
      comment: 'Vendor information validated',
    });

    await this.notificationsService.notifyWOReadyForInvoice(tenantId, wo.woNumber);

    return saved;
  }

  async generateInvoice(tenantId: string, id: string, actorId: string, actorName: string): Promise<{ jobId: string; message: string }> {
    const wo = await this.findOne(tenantId, id);
    if (!wo.isVendorValidated) {
      throw new BadRequestException('Work order must be vendor-validated before invoice generation');
    }
    if (wo.isInvoiced) {
      throw new BadRequestException('Work order is already invoiced');
    }
    const job = await this.woQueue.add('generate-invoice', {
      workOrderId: wo.id,
      tenantId,
      actorId,
      actorName,
    });
    return { jobId: String(job.id), message: 'Invoice generation queued' };
  }

  private async generateWoNumber(tenantId: string): Promise<string> {
    const count = await this.woRepository.count({
      where: { tenantId },
    });
    const padded = String(count + 1).padStart(5, '0');
    return `WO-${new Date().getFullYear()}-${padded}`;
  }
}
