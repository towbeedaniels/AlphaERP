import {
  Injectable, NotFoundException, BadRequestException, Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  WorkRequest, WorkRequestStatus, WorkRequestType, WorkRequestPriority,
} from '../../database/entities/work-request.entity';
import {
  CreateWorkRequestDto, UpdateWorkRequestDto,
} from './dto/create-work-request.dto';
import { ApprovalService } from '../approval/approval.service';
import { TimelineService } from '../timeline/timeline.service';
import { NotificationsService } from '../notifications/notifications.service';
import {
  TimelineEntityType, TimelineAction,
} from '../../database/entities/document-timeline.entity';
import {
  ApprovalDocumentType, ApprovalLevelName,
} from '../../database/entities/approval-rule.entity';
import { ApprovalRecord } from '../../database/entities/approval-record.entity';
import {
  WorkOrder, WorkOrderStatus, WorkOrderPriority, WorkOrderType,
} from '../../database/entities/work-order.entity';
import { NotificationEvent, NotificationChannel } from '../../database/entities/notification.entity';

const EDITABLE_STATUSES: WorkRequestStatus[] = [
  WorkRequestStatus.DRAFT,
  WorkRequestStatus.SUBMITTED,
  WorkRequestStatus.UNDER_CP_REVIEW,
  WorkRequestStatus.UNDER_AUDIT_REVIEW,
];

@Injectable()
export class WorkRequestsService {
  private readonly logger = new Logger(WorkRequestsService.name);

  constructor(
    @InjectRepository(WorkRequest)
    private wrRepo: Repository<WorkRequest>,
    @InjectRepository(WorkOrder)
    private woRepo: Repository<WorkOrder>,
    private approvalService: ApprovalService,
    private timelineService: TimelineService,
    private notificationsService: NotificationsService,
  ) {}

  async create(dto: CreateWorkRequestDto): Promise<WorkRequest> {
    const tenantId = dto.tenantId!;
    const wr = this.wrRepo.create({
      ...dto,
      wrNumber: await this.generateWrNumber(tenantId),
      requesterId: dto.createdBy,
      status: WorkRequestStatus.DRAFT,
    });
    const saved = await this.wrRepo.save(wr);

    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: saved.id,
      action: TimelineAction.CREATED,
      actorId: dto.createdBy,
      actorName: dto.requesterName,
      comment: `Work request ${saved.wrNumber} created`,
    });

    return saved;
  }

  async findAll(tenantId: string, query: {
    status?: WorkRequestStatus;
    type?: WorkRequestType;
    requesterId?: string;
    siteId?: string;
    clientId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const qb = this.wrRepo.createQueryBuilder('wr').where('wr.tenantId = :tenantId', { tenantId });
    if (query.status) qb.andWhere('wr.status = :status', { status: query.status });
    if (query.type) qb.andWhere('wr.type = :type', { type: query.type });
    if (query.requesterId) qb.andWhere('wr.requesterId = :requesterId', { requesterId: query.requesterId });
    if (query.siteId) qb.andWhere('wr.siteId = :siteId', { siteId: query.siteId });
    if (query.clientId) qb.andWhere('wr.clientId = :clientId', { clientId: query.clientId });
    if (query.search) {
      qb.andWhere('(wr.title ILIKE :search OR wr.wrNumber ILIKE :search OR wr.description ILIKE :search)',
        { search: `%${query.search}%` });
    }

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('wr.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string): Promise<WorkRequest> {
    const wr = await this.wrRepo.findOne({ where: { id, tenantId } });
    if (!wr) throw new NotFoundException('Work request not found');
    return wr;
  }

  async update(tenantId: string, id: string, dto: UpdateWorkRequestDto): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    if (!EDITABLE_STATUSES.includes(wr.status)) {
      throw new BadRequestException(
        `Cannot edit work request in status '${wr.status}'. Locked after approval chain begins.`,
      );
    }

    const before = { ...wr };
    Object.assign(wr, dto);
    wr.updatedBy = dto.updatedBy || wr.createdBy;
    const saved = await this.wrRepo.save(wr);

    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: id,
      action: TimelineAction.UPDATED,
      actorId: dto.updatedBy || '',
      comment: 'Work request updated',
      metadata: { changes: this.diff(before, saved) },
    });

    return saved;
  }

  async submit(tenantId: string, id: string, actorId: string, actorName: string): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    if (wr.status !== WorkRequestStatus.DRAFT && wr.status !== WorkRequestStatus.SUBMITTED) {
      throw new BadRequestException(`Cannot submit from status '${wr.status}'`);
    }
    if (!wr.cpReviewerId) throw new BadRequestException('CP reviewer must be selected before submitting');
    if (!wr.auditorId) throw new BadRequestException('Auditor must be selected before submitting');

    const oldStatus = wr.status;
    wr.status = wr.cpReviewerId ? WorkRequestStatus.UNDER_CP_REVIEW : WorkRequestStatus.SUBMITTED;
    wr.submittedAt = new Date();
    wr.updatedBy = actorId;
    const saved = await this.wrRepo.save(wr);

    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: id,
      action: TimelineAction.SUBMITTED,
      actorId,
      actorName,
      oldStatus,
      newStatus: saved.status,
      comment: `Submitted for CP review by ${actorName}`,
    });

    if (wr.cpReviewerId) {
      await this.notificationsService.send({
        tenantId,
        userId: wr.cpReviewerId,
        event: NotificationEvent.CP_REVIEW_NEEDED,
        channel: NotificationChannel.IN_APP,
        title: 'Work Request Needs CP Review',
        body: `${saved.wrNumber}: ${saved.title}`,
        referenceType: 'work_request',
        referenceId: id,
      });
    }

    return saved;
  }

  async cpReview(
    tenantId: string, id: string,
    actorId: string, actorName: string,
    accept: boolean, comment?: string,
  ): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    if (wr.status !== WorkRequestStatus.UNDER_CP_REVIEW && wr.status !== WorkRequestStatus.SUBMITTED) {
      throw new BadRequestException(`Cannot CP review from status '${wr.status}'`);
    }

    const oldStatus = wr.status;

    if (!accept) {
      wr.status = WorkRequestStatus.REJECTED;
      wr.rejectedById = actorId;
      wr.rejectionReason = comment || 'Rejected by CP reviewer';
      wr.rejectedAt = new Date();
      wr.cpComment = comment || '';
      wr.updatedBy = actorId;
      const saved = await this.wrRepo.save(wr);

      await this.timelineService.add({
        tenantId,
        entityType: TimelineEntityType.WORK_REQUEST,
        entityId: id,
        action: TimelineAction.REVIEW_REJECTED,
        actorId,
        actorName,
        oldStatus,
        newStatus: wr.status,
        comment: wr.rejectionReason,
      });

      await this.notificationsService.send({
        tenantId,
        userId: wr.requesterId,
        event: NotificationEvent.REQUEST_REJECTED,
        channel: NotificationChannel.IN_APP,
        title: 'Work Request Rejected by CP',
        body: `${saved.wrNumber}: ${wr.rejectionReason}`,
        referenceType: 'work_request',
        referenceId: id,
      });

      return saved;
    }

    wr.status = WorkRequestStatus.UNDER_AUDIT_REVIEW;
    wr.cpReviewerId = actorId;
    wr.cpReviewedAt = new Date();
    wr.cpComment = comment || '';
    wr.updatedBy = actorId;
    const saved = await this.wrRepo.save(wr);

    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: id,
      action: TimelineAction.REVIEWED,
      actorId,
      actorName,
      oldStatus,
      newStatus: wr.status,
      comment: comment || 'CP review accepted',
    });

    if (wr.auditorId) {
      await this.notificationsService.send({
        tenantId,
        userId: wr.auditorId,
        event: NotificationEvent.AUDIT_REVIEW_NEEDED,
        channel: NotificationChannel.IN_APP,
        title: 'Work Request Needs Audit Review',
        body: `${saved.wrNumber}: ${saved.title}`,
        referenceType: 'work_request',
        referenceId: id,
      });
    }

    return saved;
  }

  async auditReview(
    tenantId: string, id: string,
    actorId: string, actorName: string,
    accept: boolean, comment?: string,
  ): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    if (wr.status !== WorkRequestStatus.UNDER_AUDIT_REVIEW) {
      throw new BadRequestException(`Cannot audit review from status '${wr.status}'`);
    }

    const oldStatus = wr.status;

    if (!accept) {
      wr.status = WorkRequestStatus.REJECTED;
      wr.rejectedById = actorId;
      wr.rejectionReason = comment || 'Rejected by auditor';
      wr.rejectedAt = new Date();
      wr.auditComment = comment || '';
      wr.updatedBy = actorId;
      const saved = await this.wrRepo.save(wr);

      await this.timelineService.add({
        tenantId,
        entityType: TimelineEntityType.WORK_REQUEST,
        entityId: id,
        action: TimelineAction.REVIEW_REJECTED,
        actorId,
        actorName,
        oldStatus,
        newStatus: wr.status,
        comment: wr.rejectionReason,
      });

      await this.notificationsService.send({
        tenantId,
        userId: wr.requesterId,
        event: NotificationEvent.REQUEST_REJECTED,
        channel: NotificationChannel.IN_APP,
        title: 'Work Request Rejected by Audit',
        body: `${saved.wrNumber}: ${wr.rejectionReason}`,
        referenceType: 'work_request',
        referenceId: id,
      });

      return saved;
    }

    wr.status = WorkRequestStatus.PENDING_APPROVAL;
    wr.auditorId = actorId;
    wr.auditedAt = new Date();
    wr.auditComment = comment || '';
    wr.updatedBy = actorId;
    wr.approvedAmount = wr.estimatedAmount;
    const saved = await this.wrRepo.save(wr);

    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: id,
      action: TimelineAction.REVIEWED,
      actorId,
      actorName,
      oldStatus,
      newStatus: wr.status,
      comment: comment || 'Audit review accepted',
    });

    const records = await this.approvalService.createChain({
      tenantId,
      documentType: ApprovalDocumentType.WORK_REQUEST,
      documentId: id,
      amount: wr.estimatedAmount,
      createdBy: actorId,
    });

    if (records.length > 0) {
      saved.totalApprovalLevels = records.length;
      saved.currentApprovalLevel = 0;
      await this.wrRepo.save(saved);

      const firstLevel = records[0];
      await this.notificationsService.send({
        tenantId,
        event: NotificationEvent.APPROVAL_REQUESTED,
        channel: NotificationChannel.IN_APP,
        title: `Approval Needed: ${firstLevel.levelName}`,
        body: `${saved.wrNumber}: ${saved.title} (₦${saved.approvedAmount.toLocaleString()})`,
        referenceType: 'work_request',
        referenceId: id,
        data: { approvalRecordId: firstLevel.id, requiredRole: firstLevel.requiredRole },
      });
    } else {
      await this.approveDirectly(tenantId, id, actorId, actorName, 'No approval rule — auto-approved');
    }

    return saved;
  }

  async approveDirectly(
    tenantId: string, id: string,
    actorId: string, actorName: string, comment: string,
  ): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    wr.status = WorkRequestStatus.APPROVED;
    wr.approvedAt = new Date();
    wr.updatedBy = actorId;
    const saved = await this.wrRepo.save(wr);
    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: id,
      action: TimelineAction.APPROVED,
      actorId,
      actorName,
      comment,
    });
    return saved;
  }

  async handleApprovalChainComplete(
    tenantId: string, id: string,
  ): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    wr.status = WorkRequestStatus.APPROVED;
    wr.approvedAt = new Date();
    wr.currentApprovalLevel = wr.totalApprovalLevels;
    const saved = await this.wrRepo.save(wr);

    await this.notificationsService.send({
      tenantId,
      userId: wr.requesterId,
      event: NotificationEvent.REQUEST_APPROVED,
      channel: NotificationChannel.IN_APP,
      title: 'Work Request Approved',
      body: `${saved.wrNumber}: ${saved.title} — all approvals complete`,
      referenceType: 'work_request',
      referenceId: id,
    });

    return saved;
  }

  async handleApprovalChainRejected(
    tenantId: string, id: string, reason: string, rejectedById: string, rejectedByName: string,
  ): Promise<WorkRequest> {
    const wr = await this.findOne(tenantId, id);
    wr.status = WorkRequestStatus.REJECTED;
    wr.rejectedById = rejectedById;
    wr.rejectedAt = new Date();
    wr.rejectionReason = reason;
    const saved = await this.wrRepo.save(wr);

    await this.notificationsService.send({
      tenantId,
      userId: wr.requesterId,
      event: NotificationEvent.REQUEST_REJECTED,
      channel: NotificationChannel.IN_APP,
      title: 'Work Request Rejected',
      body: `${saved.wrNumber}: ${reason}`,
      referenceType: 'work_request',
      referenceId: id,
    });

    return saved;
  }

  async convertToWorkOrder(
    tenantId: string, id: string, actorId: string,
  ): Promise<{ workRequest: WorkRequest; workOrder: WorkOrder }> {
    const wr = await this.findOne(tenantId, id);
    if (wr.status !== WorkRequestStatus.APPROVED) {
      throw new BadRequestException(`Cannot convert from status '${wr.status}'. Must be approved first.`);
    }
    if (wr.convertedToId) {
      throw new BadRequestException(`Already converted to ${wr.convertedToType} ${wr.convertedToId}`);
    }

    const woType = wr.type === WorkRequestType.PROCUREMENT
      ? WorkOrderType.CORRECTIVE
      : this.mapWorkOrderType(wr.type);
    const woPriority = this.mapWorkOrderPriority(wr.priority);
    const wo = this.woRepo.create({
      tenantId,
      title: wr.title,
      description: wr.description,
      type: woType,
      priority: woPriority,
      siteId: wr.siteId,
      clientId: wr.clientId,
      contractId: wr.contractId,
      assetId: wr.assetId,
      createdBy: actorId,
      status: WorkOrderStatus.DRAFT,
    });
    const woNumber = await this.generateWoNumber(tenantId);
    wo.woNumber = woNumber;
    const savedWo = await this.woRepo.save(wo);

    wr.status = WorkRequestStatus.CONVERTED;
    wr.convertedToId = savedWo.id;
    wr.convertedToType = 'work_order';
    wr.convertedAt = new Date();
    wr.updatedBy = actorId;
    const savedWr = await this.wrRepo.save(wr);

    await this.timelineService.add({
      tenantId,
      entityType: TimelineEntityType.WORK_REQUEST,
      entityId: id,
      action: TimelineAction.CONVERTED,
      actorId,
      oldStatus: WorkRequestStatus.APPROVED,
      newStatus: WorkRequestStatus.CONVERTED,
      comment: `Converted to Work Order ${savedWo.woNumber}`,
      metadata: { convertedToId: savedWo.id, convertedToType: 'work_order' },
    });

    return { workRequest: savedWr, workOrder: savedWo };
  }

  async getTimeline(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.timelineService.getForEntity(tenantId, TimelineEntityType.WORK_REQUEST, id);
  }

  async getApprovalChain(tenantId: string, id: string): Promise<ApprovalRecord[]> {
    await this.findOne(tenantId, id);
    return this.approvalService.getChain(tenantId, ApprovalDocumentType.WORK_REQUEST, id);
  }

  async listForReviewer(
    tenantId: string, role: string,
  ): Promise<WorkRequest[]> {
    if (role === 'procurement') {
      return this.wrRepo.find({
        where: [
          { tenantId, status: WorkRequestStatus.SUBMITTED },
          { tenantId, status: WorkRequestStatus.UNDER_CP_REVIEW },
        ],
        order: { createdAt: 'ASC' },
      });
    }
    if (role === 'auditor') {
      return this.wrRepo.find({
        where: { tenantId, status: WorkRequestStatus.UNDER_AUDIT_REVIEW },
        order: { createdAt: 'ASC' },
      });
    }
    return [];
  }

  async listForApprover(
    tenantId: string, role: string,
  ): Promise<WorkRequest[]> {
    if (role === 'hod' || role === 'md') {
      return this.wrRepo.find({
        where: { tenantId, status: WorkRequestStatus.PENDING_APPROVAL },
        order: { createdAt: 'ASC' },
      });
    }
    return [];
  }

  private async generateWrNumber(tenantId: string): Promise<string> {
    const count = await this.wrRepo.count({ where: { tenantId } });
    const year = new Date().getFullYear();
    return `WR-${year}-${String(count + 1).padStart(5, '0')}`;
  }

  private async generateWoNumber(tenantId: string): Promise<string> {
    const count = await this.woRepo.count({ where: { tenantId } });
    const year = new Date().getFullYear();
    return `WO-${year}-${String(count + 1).padStart(5, '0')}`;
  }

  private mapWorkOrderType(wrType: WorkRequestType): WorkOrderType {
    switch (wrType) {
      case WorkRequestType.CORRECTIVE: return WorkOrderType.CORRECTIVE;
      case WorkRequestType.PREVENTIVE: return WorkOrderType.PREVENTIVE;
      case WorkRequestType.INSTALLATION: return WorkOrderType.INSTALLATION;
      case WorkRequestType.INSPECTION: return WorkOrderType.INSPECTION;
      case WorkRequestType.PROCUREMENT: return WorkOrderType.CUSTOMER_REQUEST;
      default: return WorkOrderType.CORRECTIVE;
    }
  }

  private mapWorkOrderPriority(wrPriority: WorkRequestPriority): WorkOrderPriority {
    switch (wrPriority) {
      case WorkRequestPriority.LOW: return WorkOrderPriority.LOW;
      case WorkRequestPriority.MEDIUM: return WorkOrderPriority.MEDIUM;
      case WorkRequestPriority.HIGH: return WorkOrderPriority.HIGH;
      case WorkRequestPriority.CRITICAL: return WorkOrderPriority.CRITICAL;
      case WorkRequestPriority.EMERGENCY: return WorkOrderPriority.EMERGENCY;
      default: return WorkOrderPriority.MEDIUM;
    }
  }

  private diff(before: any, after: any): Record<string, { from: any; to: any }> {
    const changes: Record<string, { from: any; to: any }> = {};
    for (const key of Object.keys(after)) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
        changes[key] = { from: before[key], to: after[key] };
      }
    }
    return changes;
  }
}
