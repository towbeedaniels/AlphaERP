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
var ApprovalService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApprovalService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const approval_rule_entity_1 = require("../../database/entities/approval-rule.entity");
const approval_record_entity_1 = require("../../database/entities/approval-record.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const timeline_service_1 = require("../timeline/timeline.service");
const work_request_entity_1 = require("../../database/entities/work-request.entity");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
let ApprovalService = ApprovalService_1 = class ApprovalService {
    constructor(ruleRepo, recordRepo, userRepo, wrRepo, timelineService) {
        this.ruleRepo = ruleRepo;
        this.recordRepo = recordRepo;
        this.userRepo = userRepo;
        this.wrRepo = wrRepo;
        this.timelineService = timelineService;
        this.logger = new common_1.Logger(ApprovalService_1.name);
    }
    async findApplicableRule(tenantId, documentType, amount) {
        const rules = await this.ruleRepo
            .createQueryBuilder('r')
            .where('r.tenantId = :tenantId', { tenantId })
            .andWhere('r.documentType = :documentType', { documentType })
            .andWhere('r.isActive = true')
            .andWhere('r.amountMin <= :amount', { amount })
            .andWhere('(r.amountMax IS NULL OR r.amountMax >= :amount)', { amount })
            .orderBy('r.priority', 'ASC')
            .addOrderBy('r.amountMax', 'ASC')
            .getMany();
        if (rules.length === 0)
            return null;
        return rules[0];
    }
    async createChain(input) {
        const rule = await this.findApplicableRule(input.tenantId, input.documentType, input.amount);
        if (!rule) {
            this.logger.warn(`No approval rule found for ${input.documentType} amount ${input.amount} tenant ${input.tenantId}`);
            return [];
        }
        const records = [];
        const level1Role = this.roleForLevel(rule.levelName1);
        const level1 = this.recordRepo.create({
            tenantId: input.tenantId,
            documentType: input.documentType,
            documentId: input.documentId,
            level: 1,
            levelName: rule.levelName1,
            requiredRole: level1Role,
            amountThreshold: rule.amountMin,
            status: approval_record_entity_1.ApprovalRecordStatus.PENDING,
        });
        records.push(await this.recordRepo.save(level1));
        if (rule.levelCount >= 2 && rule.levelName2) {
            const level2Role = this.roleForLevel(rule.levelName2);
            const level2 = this.recordRepo.create({
                tenantId: input.tenantId,
                documentType: input.documentType,
                documentId: input.documentId,
                level: 2,
                levelName: rule.levelName2,
                requiredRole: level2Role,
                amountThreshold: rule.amountMin,
                status: approval_record_entity_1.ApprovalRecordStatus.PENDING,
            });
            records.push(await this.recordRepo.save(level2));
        }
        await this.timelineService.add({
            tenantId: input.tenantId,
            entityType: this.toTimelineEntity(input.documentType),
            entityId: input.documentId,
            action: document_timeline_entity_1.TimelineAction.APPROVAL_REQUESTED,
            actorId: input.createdBy,
            comment: `Approval chain created: ${rule.levelCount} level(s) - ${rule.levelName1}${rule.levelName2 ? ', ' + rule.levelName2 : ''}`,
        });
        return records;
    }
    async listEligibleApprovers(tenantId, role) {
        return this.userRepo.find({
            where: { tenantId, role, isActive: true },
            order: { firstName: 'ASC' },
        });
    }
    async assignApprover(recordId, approverId, approverName) {
        const record = await this.recordRepo.findOne({ where: { id: recordId } });
        if (!record)
            throw new common_1.NotFoundException('Approval record not found');
        if (record.status !== approval_record_entity_1.ApprovalRecordStatus.PENDING) {
            throw new common_1.BadRequestException(`Cannot assign approver to ${record.status} record`);
        }
        record.assignedApproverId = approverId;
        record.assignedApproverName = approverName;
        return this.recordRepo.save(record);
    }
    async approve(recordId, deciderId, deciderName, comment) {
        const record = await this.recordRepo.findOne({ where: { id: recordId } });
        if (!record)
            throw new common_1.NotFoundException('Approval record not found');
        if (record.status !== approval_record_entity_1.ApprovalRecordStatus.PENDING) {
            throw new common_1.BadRequestException(`Cannot approve ${record.status} record`);
        }
        if (record.assignedApproverId && record.assignedApproverId !== deciderId) {
            throw new common_1.BadRequestException('Only the assigned approver can approve this record');
        }
        record.status = approval_record_entity_1.ApprovalRecordStatus.APPROVED;
        record.decidedById = deciderId;
        record.decidedByName = deciderName;
        record.decidedAt = new Date();
        record.comment = comment || '';
        await this.recordRepo.save(record);
        const allRecords = await this.recordRepo.find({
            where: {
                tenantId: record.tenantId,
                documentType: record.documentType,
                documentId: record.documentId,
            },
            order: { level: 'ASC' },
        });
        const chainComplete = allRecords.every(r => r.status === approval_record_entity_1.ApprovalRecordStatus.APPROVED);
        if (chainComplete && record.documentType === approval_rule_entity_1.ApprovalDocumentType.WORK_REQUEST) {
            const wr = await this.wrRepo.findOne({
                where: { id: record.documentId, tenantId: record.tenantId },
            });
            if (wr) {
                wr.status = 'approved';
                wr.approvedAt = new Date();
                wr.currentApprovalLevel = wr.totalApprovalLevels;
                await this.wrRepo.save(wr);
            }
        }
        await this.timelineService.add({
            tenantId: record.tenantId,
            entityType: this.toTimelineEntity(record.documentType),
            entityId: record.documentId,
            action: document_timeline_entity_1.TimelineAction.APPROVED,
            actorId: deciderId,
            actorName: deciderName,
            comment: comment || `Level ${record.level} (${record.levelName}) approved`,
            metadata: { level: record.level, levelName: record.levelName, chainComplete },
        });
        return { record, chainComplete };
    }
    async reject(recordId, deciderId, deciderName, reason) {
        const record = await this.recordRepo.findOne({ where: { id: recordId } });
        if (!record)
            throw new common_1.NotFoundException('Approval record not found');
        if (record.status !== approval_record_entity_1.ApprovalRecordStatus.PENDING) {
            throw new common_1.BadRequestException(`Cannot reject ${record.status} record`);
        }
        if (record.assignedApproverId && record.assignedApproverId !== deciderId) {
            throw new common_1.BadRequestException('Only the assigned approver can reject this record');
        }
        record.status = approval_record_entity_1.ApprovalRecordStatus.REJECTED;
        record.decidedById = deciderId;
        record.decidedByName = deciderName;
        record.decidedAt = new Date();
        record.comment = reason;
        await this.recordRepo.save(record);
        const allRecords = await this.recordRepo.find({
            where: {
                tenantId: record.tenantId,
                documentType: record.documentType,
                documentId: record.documentId,
            },
        });
        for (const r of allRecords) {
            if (r.id !== record.id && r.status === approval_record_entity_1.ApprovalRecordStatus.PENDING) {
                r.status = approval_record_entity_1.ApprovalRecordStatus.SKIPPED;
                await this.recordRepo.save(r);
            }
        }
        await this.timelineService.add({
            tenantId: record.tenantId,
            entityType: this.toTimelineEntity(record.documentType),
            entityId: record.documentId,
            action: document_timeline_entity_1.TimelineAction.REJECTED,
            actorId: deciderId,
            actorName: deciderName,
            comment: reason,
            metadata: { level: record.level, levelName: record.levelName },
        });
        return { record, chainRejected: true };
    }
    async getChain(tenantId, documentType, documentId) {
        return this.recordRepo.find({
            where: { tenantId, documentType, documentId },
            order: { level: 'ASC' },
        });
    }
    async getPendingForApprover(tenantId, approverId) {
        return this.recordRepo.find({
            where: {
                tenantId,
                assignedApproverId: approverId,
                status: approval_record_entity_1.ApprovalRecordStatus.PENDING,
            },
            order: { createdAt: 'ASC' },
        });
    }
    async getPendingForRole(tenantId, role) {
        return this.recordRepo
            .createQueryBuilder('r')
            .where('r.tenantId = :tenantId', { tenantId })
            .andWhere('r.requiredRole = :role', { role })
            .andWhere('r.status = :status', { status: approval_record_entity_1.ApprovalRecordStatus.PENDING })
            .andWhere('r.assignedApproverId IS NULL')
            .orderBy('r.createdAt', 'ASC')
            .getMany();
    }
    async getAllPending(tenantId) {
        return this.recordRepo.find({
            where: { tenantId, status: approval_record_entity_1.ApprovalRecordStatus.PENDING },
            order: { createdAt: 'ASC' },
        });
    }
    roleForLevel(level) {
        switch (level) {
            case approval_rule_entity_1.ApprovalLevelName.HEAD_OF_DEPARTMENT:
                return user_entity_1.UserRole.HOD;
            case approval_rule_entity_1.ApprovalLevelName.MANAGING_DIRECTOR:
                return user_entity_1.UserRole.MD;
            case approval_rule_entity_1.ApprovalLevelName.FINANCE_REVIEW:
                return user_entity_1.UserRole.FINANCE;
            case approval_rule_entity_1.ApprovalLevelName.CONTRACT_REVIEW:
                return user_entity_1.UserRole.PROCUREMENT;
            default:
                return user_entity_1.UserRole.ADMIN;
        }
    }
    toTimelineEntity(docType) {
        switch (docType) {
            case approval_rule_entity_1.ApprovalDocumentType.WORK_REQUEST:
                return document_timeline_entity_1.TimelineEntityType.WORK_REQUEST;
            case approval_rule_entity_1.ApprovalDocumentType.WORK_ORDER:
                return document_timeline_entity_1.TimelineEntityType.WORK_ORDER;
            case approval_rule_entity_1.ApprovalDocumentType.PURCHASE_ORDER:
                return document_timeline_entity_1.TimelineEntityType.PURCHASE_ORDER;
            case approval_rule_entity_1.ApprovalDocumentType.REQUISITION:
                return document_timeline_entity_1.TimelineEntityType.REQUISITION;
            case approval_rule_entity_1.ApprovalDocumentType.CONTRACT:
                return document_timeline_entity_1.TimelineEntityType.CONTRACT;
            default:
                return document_timeline_entity_1.TimelineEntityType.WORK_ORDER;
        }
    }
};
exports.ApprovalService = ApprovalService;
exports.ApprovalService = ApprovalService = ApprovalService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(approval_rule_entity_1.ApprovalRule)),
    __param(1, (0, typeorm_1.InjectRepository)(approval_record_entity_1.ApprovalRecord)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(work_request_entity_1.WorkRequest)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        timeline_service_1.TimelineService])
], ApprovalService);
//# sourceMappingURL=approval.service.js.map