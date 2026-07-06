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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkOrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bull_1 = require("@nestjs/bull");
const work_order_entity_1 = require("../../database/entities/work-order.entity");
const notifications_service_1 = require("../notifications/notifications.service");
const timeline_service_1 = require("../timeline/timeline.service");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
let WorkOrdersService = class WorkOrdersService {
    constructor(woRepository, woQueue, notificationsService, timelineService) {
        this.woRepository = woRepository;
        this.woQueue = woQueue;
        this.notificationsService = notificationsService;
        this.timelineService = timelineService;
    }
    async create(dto) {
        const wo = this.woRepository.create({
            ...dto,
            woNumber: await this.generateWoNumber(dto.tenantId),
            status: work_order_entity_1.WorkOrderStatus.DRAFT,
        });
        return this.woRepository.save(wo);
    }
    async findAll(tenantId, query) {
        const qb = this.woRepository.createQueryBuilder('wo')
            .where('wo.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('wo.status = :status', { status: query.status });
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        if (query.clientId)
            qb.andWhere('wo.clientId = :clientId', { clientId: query.clientId });
        if (query.assetId)
            qb.andWhere('wo.assetId = :assetId', { assetId: query.assetId });
        if (query.assignedTo)
            qb.andWhere('wo.assignedTo = :assignedTo', { assignedTo: query.assignedTo });
        if (query.type)
            qb.andWhere('wo.type = :type', { type: query.type });
        if (query.priority)
            qb.andWhere('wo.priority = :priority', { priority: query.priority });
        if (query.fromDate)
            qb.andWhere('wo.createdAt >= :fromDate', { fromDate: query.fromDate });
        if (query.toDate)
            qb.andWhere('wo.createdAt <= :toDate', { toDate: query.toDate });
        if (query.isInvoiced !== undefined)
            qb.andWhere('wo.isInvoiced = :isInvoiced', { isInvoiced: query.isInvoiced });
        if (query.isVendorValidated !== undefined)
            qb.andWhere('wo.isVendorValidated = :isVendorValidated', { isVendorValidated: query.isVendorValidated });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;
        qb.orderBy('wo.createdAt', 'DESC').skip(skip).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOne(tenantId, id) {
        const wo = await this.woRepository.findOne({
            where: { id, tenantId },
        });
        if (!wo)
            throw new common_1.NotFoundException('Work order not found');
        return wo;
    }
    async update(tenantId, id, dto) {
        const wo = await this.findOne(tenantId, id);
        Object.assign(wo, { ...dto });
        return this.woRepository.save(wo);
    }
    async assign(tenantId, id, assignedTo, assignedTeam) {
        const wo = await this.findOne(tenantId, id);
        wo.status = work_order_entity_1.WorkOrderStatus.ASSIGNED;
        wo.assignedTo = assignedTo;
        wo.assignedTeam = assignedTeam || wo.assignedTeam;
        wo.updatedBy = assignedTo;
        return this.woRepository.save(wo);
    }
    async startWork(tenantId, id, userId) {
        const wo = await this.findOne(tenantId, id);
        wo.status = work_order_entity_1.WorkOrderStatus.IN_PROGRESS;
        wo.startedAt = new Date();
        wo.updatedBy = userId;
        return this.woRepository.save(wo);
    }
    async complete(tenantId, id, dto) {
        const wo = await this.findOne(tenantId, id);
        wo.status = work_order_entity_1.WorkOrderStatus.PENDING_APPROVAL;
        wo.completedAt = new Date();
        wo.resolutionNotes = dto.resolutionNotes || '';
        wo.actualLaborHours = Number(dto.actualLaborHours ?? wo.actualLaborHours) || 0;
        wo.laborCost = Number(dto.laborCost ?? wo.laborCost) || 0;
        wo.partsCost = Number(dto.partsCost ?? wo.partsCost) || 0;
        wo.subconCost = Number(dto.subconCost ?? wo.subconCost) || 0;
        wo.otherCost = Number(dto.otherCost ?? wo.otherCost) || 0;
        wo.totalCost = wo.laborCost + wo.partsCost + wo.subconCost + wo.otherCost;
        if (dto.checklist)
            wo.checklist = dto.checklist;
        if (dto.signature)
            wo.signature = dto.signature;
        if (dto.photos)
            wo.photos = dto.photos;
        wo.causeCategory = dto.causeCategory || wo.causeCategory;
        wo.failureCode = dto.failureCode || wo.failureCode;
        wo.downtimeMinutes = Number(dto.downtimeMinutes ?? wo.downtimeMinutes) || 0;
        wo.completedBy = dto.completedBy || '';
        wo.updatedBy = dto.completedBy || '';
        return this.woRepository.save(wo);
    }
    async approve(tenantId, id, approvedBy, actorName) {
        const wo = await this.findOne(tenantId, id);
        if (wo.status !== work_order_entity_1.WorkOrderStatus.PENDING_APPROVAL) {
            throw new common_1.BadRequestException(`Work order cannot be approved from status "${wo.status}"`);
        }
        const oldStatus = wo.status;
        wo.status = work_order_entity_1.WorkOrderStatus.COMPLETED;
        wo.approvedBy = approvedBy;
        wo.approvedAt = new Date();
        wo.updatedBy = approvedBy;
        const saved = await this.woRepository.save(wo);
        await this.timelineService.add({
            tenantId,
            entityType: 'work_order',
            entityId: wo.id,
            action: document_timeline_entity_1.TimelineAction.APPROVED,
            actorId: approvedBy,
            actorName,
            oldStatus,
            newStatus: work_order_entity_1.WorkOrderStatus.COMPLETED,
            comment: 'Work order approved',
        });
        await this.notificationsService.notifyWOReadyForValidation(tenantId, wo.woNumber);
        return saved;
    }
    async cancel(tenantId, id, reason, userId) {
        const wo = await this.findOne(tenantId, id);
        wo.status = work_order_entity_1.WorkOrderStatus.CANCELLED;
        wo.resolutionNotes = `Cancelled: ${reason}`;
        wo.updatedBy = userId;
        return this.woRepository.save(wo);
    }
    async markVendorValidated(tenantId, id, validatedBy, actorName) {
        const wo = await this.findOne(tenantId, id);
        if (wo.status !== work_order_entity_1.WorkOrderStatus.COMPLETED) {
            throw new common_1.BadRequestException(`Only completed work orders can be vendor-validated. Current status: "${wo.status}"`);
        }
        if (wo.isInvoiced) {
            throw new common_1.BadRequestException('Cannot vendor-validate an already-invoiced work order');
        }
        wo.isVendorValidated = true;
        wo.vendorValidatedBy = validatedBy;
        wo.vendorValidatedAt = new Date();
        wo.updatedBy = validatedBy;
        const saved = await this.woRepository.save(wo);
        await this.timelineService.add({
            tenantId,
            entityType: 'work_order',
            entityId: wo.id,
            action: document_timeline_entity_1.TimelineAction.VENDOR_VALIDATED,
            actorId: validatedBy,
            actorName,
            comment: 'Vendor information validated',
        });
        await this.notificationsService.notifyWOReadyForInvoice(tenantId, wo.woNumber);
        return saved;
    }
    async generateInvoice(tenantId, id, actorId, actorName) {
        const wo = await this.findOne(tenantId, id);
        if (!wo.isVendorValidated) {
            throw new common_1.BadRequestException('Work order must be vendor-validated before invoice generation');
        }
        if (wo.isInvoiced) {
            throw new common_1.BadRequestException('Work order is already invoiced');
        }
        const job = await this.woQueue.add('generate-invoice', {
            workOrderId: wo.id,
            tenantId,
            actorId,
            actorName,
        });
        return { jobId: String(job.id), message: 'Invoice generation queued' };
    }
    async generateWoNumber(tenantId) {
        const count = await this.woRepository.count({
            where: { tenantId },
        });
        const padded = String(count + 1).padStart(5, '0');
        return `WO-${new Date().getFullYear()}-${padded}`;
    }
};
exports.WorkOrdersService = WorkOrdersService;
exports.WorkOrdersService = WorkOrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(work_order_entity_1.WorkOrder)),
    __param(1, (0, bull_1.InjectQueue)('work-orders')),
    __metadata("design:paramtypes", [typeorm_2.Repository, Object, notifications_service_1.NotificationsService,
        timeline_service_1.TimelineService])
], WorkOrdersService);
//# sourceMappingURL=work-orders.service.js.map