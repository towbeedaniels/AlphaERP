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
var WorkRequestsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkRequestsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const work_request_entity_1 = require("../../database/entities/work-request.entity");
const approval_service_1 = require("../approval/approval.service");
const timeline_service_1 = require("../timeline/timeline.service");
const notifications_service_1 = require("../notifications/notifications.service");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
const approval_rule_entity_1 = require("../../database/entities/approval-rule.entity");
const work_order_entity_1 = require("../../database/entities/work-order.entity");
const notification_entity_1 = require("../../database/entities/notification.entity");
const EDITABLE_STATUSES = [
    work_request_entity_1.WorkRequestStatus.DRAFT,
    work_request_entity_1.WorkRequestStatus.SUBMITTED,
    work_request_entity_1.WorkRequestStatus.UNDER_CP_REVIEW,
    work_request_entity_1.WorkRequestStatus.UNDER_AUDIT_REVIEW,
];
let WorkRequestsService = WorkRequestsService_1 = class WorkRequestsService {
    constructor(wrRepo, woRepo, approvalService, timelineService, notificationsService) {
        this.wrRepo = wrRepo;
        this.woRepo = woRepo;
        this.approvalService = approvalService;
        this.timelineService = timelineService;
        this.notificationsService = notificationsService;
        this.logger = new common_1.Logger(WorkRequestsService_1.name);
    }
    async create(dto) {
        const tenantId = dto.tenantId;
        const wr = this.wrRepo.create({
            ...dto,
            wrNumber: await this.generateWrNumber(tenantId),
            requesterId: dto.createdBy,
            status: work_request_entity_1.WorkRequestStatus.DRAFT,
        });
        const saved = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: saved.id,
            action: document_timeline_entity_1.TimelineAction.CREATED,
            actorId: dto.createdBy,
            actorName: dto.requesterName,
            comment: `Work request ${saved.wrNumber} created`,
        });
        return saved;
    }
    async findAll(tenantId, query) {
        const qb = this.wrRepo.createQueryBuilder('wr').where('wr.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('wr.status = :status', { status: query.status });
        if (query.type)
            qb.andWhere('wr.type = :type', { type: query.type });
        if (query.requesterId)
            qb.andWhere('wr.requesterId = :requesterId', { requesterId: query.requesterId });
        if (query.siteId)
            qb.andWhere('wr.siteId = :siteId', { siteId: query.siteId });
        if (query.clientId)
            qb.andWhere('wr.clientId = :clientId', { clientId: query.clientId });
        if (query.search) {
            qb.andWhere('(wr.title ILIKE :search OR wr.wrNumber ILIKE :search OR wr.description ILIKE :search)', { search: `%${query.search}%` });
        }
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        qb.orderBy('wr.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOne(tenantId, id) {
        const wr = await this.wrRepo.findOne({ where: { id, tenantId } });
        if (!wr)
            throw new common_1.NotFoundException('Work request not found');
        return wr;
    }
    async update(tenantId, id, dto) {
        const wr = await this.findOne(tenantId, id);
        if (!EDITABLE_STATUSES.includes(wr.status)) {
            throw new common_1.BadRequestException(`Cannot edit work request in status '${wr.status}'. Locked after approval chain begins.`);
        }
        const before = { ...wr };
        Object.assign(wr, dto);
        wr.updatedBy = dto.updatedBy || wr.createdBy;
        const saved = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: id,
            action: document_timeline_entity_1.TimelineAction.UPDATED,
            actorId: dto.updatedBy || '',
            comment: 'Work request updated',
            metadata: { changes: this.diff(before, saved) },
        });
        return saved;
    }
    async submit(tenantId, id, actorId, actorName) {
        const wr = await this.findOne(tenantId, id);
        if (wr.status !== work_request_entity_1.WorkRequestStatus.DRAFT && wr.status !== work_request_entity_1.WorkRequestStatus.SUBMITTED) {
            throw new common_1.BadRequestException(`Cannot submit from status '${wr.status}'`);
        }
        if (!wr.cpReviewerId)
            throw new common_1.BadRequestException('CP reviewer must be selected before submitting');
        if (!wr.auditorId)
            throw new common_1.BadRequestException('Auditor must be selected before submitting');
        const oldStatus = wr.status;
        wr.status = wr.cpReviewerId ? work_request_entity_1.WorkRequestStatus.UNDER_CP_REVIEW : work_request_entity_1.WorkRequestStatus.SUBMITTED;
        wr.submittedAt = new Date();
        wr.updatedBy = actorId;
        const saved = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: id,
            action: document_timeline_entity_1.TimelineAction.SUBMITTED,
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
                event: notification_entity_1.NotificationEvent.CP_REVIEW_NEEDED,
                channel: notification_entity_1.NotificationChannel.IN_APP,
                title: 'Work Request Needs CP Review',
                body: `${saved.wrNumber}: ${saved.title}`,
                referenceType: 'work_request',
                referenceId: id,
            });
        }
        return saved;
    }
    async cpReview(tenantId, id, actorId, actorName, accept, comment) {
        const wr = await this.findOne(tenantId, id);
        if (wr.status !== work_request_entity_1.WorkRequestStatus.UNDER_CP_REVIEW && wr.status !== work_request_entity_1.WorkRequestStatus.SUBMITTED) {
            throw new common_1.BadRequestException(`Cannot CP review from status '${wr.status}'`);
        }
        const oldStatus = wr.status;
        if (!accept) {
            wr.status = work_request_entity_1.WorkRequestStatus.REJECTED;
            wr.rejectedById = actorId;
            wr.rejectionReason = comment || 'Rejected by CP reviewer';
            wr.rejectedAt = new Date();
            wr.cpComment = comment || '';
            wr.updatedBy = actorId;
            const saved = await this.wrRepo.save(wr);
            await this.timelineService.add({
                tenantId,
                entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
                entityId: id,
                action: document_timeline_entity_1.TimelineAction.REVIEW_REJECTED,
                actorId,
                actorName,
                oldStatus,
                newStatus: wr.status,
                comment: wr.rejectionReason,
            });
            await this.notificationsService.send({
                tenantId,
                userId: wr.requesterId,
                event: notification_entity_1.NotificationEvent.REQUEST_REJECTED,
                channel: notification_entity_1.NotificationChannel.IN_APP,
                title: 'Work Request Rejected by CP',
                body: `${saved.wrNumber}: ${wr.rejectionReason}`,
                referenceType: 'work_request',
                referenceId: id,
            });
            return saved;
        }
        wr.status = work_request_entity_1.WorkRequestStatus.UNDER_AUDIT_REVIEW;
        wr.cpReviewerId = actorId;
        wr.cpReviewedAt = new Date();
        wr.cpComment = comment || '';
        wr.updatedBy = actorId;
        const saved = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: id,
            action: document_timeline_entity_1.TimelineAction.REVIEWED,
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
                event: notification_entity_1.NotificationEvent.AUDIT_REVIEW_NEEDED,
                channel: notification_entity_1.NotificationChannel.IN_APP,
                title: 'Work Request Needs Audit Review',
                body: `${saved.wrNumber}: ${saved.title}`,
                referenceType: 'work_request',
                referenceId: id,
            });
        }
        return saved;
    }
    async auditReview(tenantId, id, actorId, actorName, accept, comment) {
        const wr = await this.findOne(tenantId, id);
        if (wr.status !== work_request_entity_1.WorkRequestStatus.UNDER_AUDIT_REVIEW) {
            throw new common_1.BadRequestException(`Cannot audit review from status '${wr.status}'`);
        }
        const oldStatus = wr.status;
        if (!accept) {
            wr.status = work_request_entity_1.WorkRequestStatus.REJECTED;
            wr.rejectedById = actorId;
            wr.rejectionReason = comment || 'Rejected by auditor';
            wr.rejectedAt = new Date();
            wr.auditComment = comment || '';
            wr.updatedBy = actorId;
            const saved = await this.wrRepo.save(wr);
            await this.timelineService.add({
                tenantId,
                entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
                entityId: id,
                action: document_timeline_entity_1.TimelineAction.REVIEW_REJECTED,
                actorId,
                actorName,
                oldStatus,
                newStatus: wr.status,
                comment: wr.rejectionReason,
            });
            await this.notificationsService.send({
                tenantId,
                userId: wr.requesterId,
                event: notification_entity_1.NotificationEvent.REQUEST_REJECTED,
                channel: notification_entity_1.NotificationChannel.IN_APP,
                title: 'Work Request Rejected by Audit',
                body: `${saved.wrNumber}: ${wr.rejectionReason}`,
                referenceType: 'work_request',
                referenceId: id,
            });
            return saved;
        }
        wr.status = work_request_entity_1.WorkRequestStatus.PENDING_APPROVAL;
        wr.auditorId = actorId;
        wr.auditedAt = new Date();
        wr.auditComment = comment || '';
        wr.updatedBy = actorId;
        wr.approvedAmount = wr.estimatedAmount;
        const saved = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: id,
            action: document_timeline_entity_1.TimelineAction.REVIEWED,
            actorId,
            actorName,
            oldStatus,
            newStatus: wr.status,
            comment: comment || 'Audit review accepted',
        });
        const records = await this.approvalService.createChain({
            tenantId,
            documentType: approval_rule_entity_1.ApprovalDocumentType.WORK_REQUEST,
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
                event: notification_entity_1.NotificationEvent.APPROVAL_REQUESTED,
                channel: notification_entity_1.NotificationChannel.IN_APP,
                title: `Approval Needed: ${firstLevel.levelName}`,
                body: `${saved.wrNumber}: ${saved.title} (₦${saved.approvedAmount.toLocaleString()})`,
                referenceType: 'work_request',
                referenceId: id,
                data: { approvalRecordId: firstLevel.id, requiredRole: firstLevel.requiredRole },
            });
        }
        else {
            await this.approveDirectly(tenantId, id, actorId, actorName, 'No approval rule — auto-approved');
        }
        return saved;
    }
    async approveDirectly(tenantId, id, actorId, actorName, comment) {
        const wr = await this.findOne(tenantId, id);
        wr.status = work_request_entity_1.WorkRequestStatus.APPROVED;
        wr.approvedAt = new Date();
        wr.updatedBy = actorId;
        const saved = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: id,
            action: document_timeline_entity_1.TimelineAction.APPROVED,
            actorId,
            actorName,
            comment,
        });
        return saved;
    }
    async handleApprovalChainComplete(tenantId, id) {
        const wr = await this.findOne(tenantId, id);
        wr.status = work_request_entity_1.WorkRequestStatus.APPROVED;
        wr.approvedAt = new Date();
        wr.currentApprovalLevel = wr.totalApprovalLevels;
        const saved = await this.wrRepo.save(wr);
        await this.notificationsService.send({
            tenantId,
            userId: wr.requesterId,
            event: notification_entity_1.NotificationEvent.REQUEST_APPROVED,
            channel: notification_entity_1.NotificationChannel.IN_APP,
            title: 'Work Request Approved',
            body: `${saved.wrNumber}: ${saved.title} — all approvals complete`,
            referenceType: 'work_request',
            referenceId: id,
        });
        return saved;
    }
    async handleApprovalChainRejected(tenantId, id, reason, rejectedById, rejectedByName) {
        const wr = await this.findOne(tenantId, id);
        wr.status = work_request_entity_1.WorkRequestStatus.REJECTED;
        wr.rejectedById = rejectedById;
        wr.rejectedAt = new Date();
        wr.rejectionReason = reason;
        const saved = await this.wrRepo.save(wr);
        await this.notificationsService.send({
            tenantId,
            userId: wr.requesterId,
            event: notification_entity_1.NotificationEvent.REQUEST_REJECTED,
            channel: notification_entity_1.NotificationChannel.IN_APP,
            title: 'Work Request Rejected',
            body: `${saved.wrNumber}: ${reason}`,
            referenceType: 'work_request',
            referenceId: id,
        });
        return saved;
    }
    async convertToWorkOrder(tenantId, id, actorId) {
        const wr = await this.findOne(tenantId, id);
        if (wr.status !== work_request_entity_1.WorkRequestStatus.APPROVED) {
            throw new common_1.BadRequestException(`Cannot convert from status '${wr.status}'. Must be approved first.`);
        }
        if (wr.convertedToId) {
            throw new common_1.BadRequestException(`Already converted to ${wr.convertedToType} ${wr.convertedToId}`);
        }
        const woType = wr.type === work_request_entity_1.WorkRequestType.PROCUREMENT
            ? work_order_entity_1.WorkOrderType.CORRECTIVE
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
            status: work_order_entity_1.WorkOrderStatus.DRAFT,
        });
        const woNumber = await this.generateWoNumber(tenantId);
        wo.woNumber = woNumber;
        const savedWo = await this.woRepo.save(wo);
        wr.status = work_request_entity_1.WorkRequestStatus.CONVERTED;
        wr.convertedToId = savedWo.id;
        wr.convertedToType = 'work_order';
        wr.convertedAt = new Date();
        wr.updatedBy = actorId;
        const savedWr = await this.wrRepo.save(wr);
        await this.timelineService.add({
            tenantId,
            entityType: document_timeline_entity_1.TimelineEntityType.WORK_REQUEST,
            entityId: id,
            action: document_timeline_entity_1.TimelineAction.CONVERTED,
            actorId,
            oldStatus: work_request_entity_1.WorkRequestStatus.APPROVED,
            newStatus: work_request_entity_1.WorkRequestStatus.CONVERTED,
            comment: `Converted to Work Order ${savedWo.woNumber}`,
            metadata: { convertedToId: savedWo.id, convertedToType: 'work_order' },
        });
        return { workRequest: savedWr, workOrder: savedWo };
    }
    async getTimeline(tenantId, id) {
        await this.findOne(tenantId, id);
        return this.timelineService.getForEntity(tenantId, document_timeline_entity_1.TimelineEntityType.WORK_REQUEST, id);
    }
    async getApprovalChain(tenantId, id) {
        await this.findOne(tenantId, id);
        return this.approvalService.getChain(tenantId, approval_rule_entity_1.ApprovalDocumentType.WORK_REQUEST, id);
    }
    async listForReviewer(tenantId, role) {
        if (role === 'procurement') {
            return this.wrRepo.find({
                where: [
                    { tenantId, status: work_request_entity_1.WorkRequestStatus.SUBMITTED },
                    { tenantId, status: work_request_entity_1.WorkRequestStatus.UNDER_CP_REVIEW },
                ],
                order: { createdAt: 'ASC' },
            });
        }
        if (role === 'auditor') {
            return this.wrRepo.find({
                where: { tenantId, status: work_request_entity_1.WorkRequestStatus.UNDER_AUDIT_REVIEW },
                order: { createdAt: 'ASC' },
            });
        }
        return [];
    }
    async listForApprover(tenantId, role) {
        if (role === 'hod' || role === 'md') {
            return this.wrRepo.find({
                where: { tenantId, status: work_request_entity_1.WorkRequestStatus.PENDING_APPROVAL },
                order: { createdAt: 'ASC' },
            });
        }
        return [];
    }
    async generateWrNumber(tenantId) {
        const count = await this.wrRepo.count({ where: { tenantId } });
        const year = new Date().getFullYear();
        return `WR-${year}-${String(count + 1).padStart(5, '0')}`;
    }
    async generateWoNumber(tenantId) {
        const count = await this.woRepo.count({ where: { tenantId } });
        const year = new Date().getFullYear();
        return `WO-${year}-${String(count + 1).padStart(5, '0')}`;
    }
    mapWorkOrderType(wrType) {
        switch (wrType) {
            case work_request_entity_1.WorkRequestType.CORRECTIVE: return work_order_entity_1.WorkOrderType.CORRECTIVE;
            case work_request_entity_1.WorkRequestType.PREVENTIVE: return work_order_entity_1.WorkOrderType.PREVENTIVE;
            case work_request_entity_1.WorkRequestType.INSTALLATION: return work_order_entity_1.WorkOrderType.INSTALLATION;
            case work_request_entity_1.WorkRequestType.INSPECTION: return work_order_entity_1.WorkOrderType.INSPECTION;
            case work_request_entity_1.WorkRequestType.PROCUREMENT: return work_order_entity_1.WorkOrderType.CUSTOMER_REQUEST;
            default: return work_order_entity_1.WorkOrderType.CORRECTIVE;
        }
    }
    mapWorkOrderPriority(wrPriority) {
        switch (wrPriority) {
            case work_request_entity_1.WorkRequestPriority.LOW: return work_order_entity_1.WorkOrderPriority.LOW;
            case work_request_entity_1.WorkRequestPriority.MEDIUM: return work_order_entity_1.WorkOrderPriority.MEDIUM;
            case work_request_entity_1.WorkRequestPriority.HIGH: return work_order_entity_1.WorkOrderPriority.HIGH;
            case work_request_entity_1.WorkRequestPriority.CRITICAL: return work_order_entity_1.WorkOrderPriority.CRITICAL;
            case work_request_entity_1.WorkRequestPriority.EMERGENCY: return work_order_entity_1.WorkOrderPriority.EMERGENCY;
            default: return work_order_entity_1.WorkOrderPriority.MEDIUM;
        }
    }
    diff(before, after) {
        const changes = {};
        for (const key of Object.keys(after)) {
            if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
                changes[key] = { from: before[key], to: after[key] };
            }
        }
        return changes;
    }
};
exports.WorkRequestsService = WorkRequestsService;
exports.WorkRequestsService = WorkRequestsService = WorkRequestsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(work_request_entity_1.WorkRequest)),
    __param(1, (0, typeorm_1.InjectRepository)(work_order_entity_1.WorkOrder)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        approval_service_1.ApprovalService,
        timeline_service_1.TimelineService,
        notifications_service_1.NotificationsService])
], WorkRequestsService);
//# sourceMappingURL=work-requests.service.js.map