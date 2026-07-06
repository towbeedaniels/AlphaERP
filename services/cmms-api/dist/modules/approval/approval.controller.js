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
exports.ApprovalController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const approval_service_1 = require("./approval.service");
const create_approval_rule_dto_1 = require("./dto/create-approval-rule.dto");
const approval_rule_entity_1 = require("../../database/entities/approval-rule.entity");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_entity_1 = require("../../database/entities/user.entity");
const approval_record_entity_1 = require("../../database/entities/approval-record.entity");
let ApprovalController = class ApprovalController {
    constructor(service, ruleRepo, recordRepo) {
        this.service = service;
        this.ruleRepo = ruleRepo;
        this.recordRepo = recordRepo;
    }
    async listRules(tenantId, documentType) {
        const qb = this.ruleRepo.createQueryBuilder('r').where('r.tenantId = :tenantId', { tenantId });
        if (documentType)
            qb.andWhere('r.documentType = :documentType', { documentType });
        qb.orderBy('r.priority', 'ASC').addOrderBy('r.amountMin', 'ASC');
        return qb.getMany();
    }
    async createRule(dto) {
        const rule = this.ruleRepo.create(dto);
        return this.ruleRepo.save(rule);
    }
    async updateRule(tenantId, id, dto) {
        const rule = await this.ruleRepo.findOne({ where: { id, tenantId } });
        if (!rule)
            throw new Error('Rule not found');
        Object.assign(rule, dto);
        return this.ruleRepo.save(rule);
    }
    async listEligible(tenantId, role) {
        const users = await this.service.listEligibleApprovers(tenantId, role);
        return users.map(u => ({
            id: u.id,
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            role: u.role,
            fullName: `${u.firstName} ${u.lastName}`,
        }));
    }
    async getChain(tenantId, documentType, documentId) {
        return this.service.getChain(tenantId, documentType, documentId);
    }
    async pending(tenantId) {
        return this.service.getAllPending(tenantId);
    }
    async mine(tenantId, userId) {
        if (!userId)
            return [];
        return this.service.getPendingForApprover(tenantId, userId);
    }
    async assign(id, body) {
        return this.service.assignApprover(id, body.approverId, body.approverName);
    }
    async approve(id, body) {
        return this.service.approve(id, body.deciderId, body.deciderName, body.comment);
    }
    async reject(id, body) {
        return this.service.reject(id, body.deciderId, body.deciderName, body.reason);
    }
};
exports.ApprovalController = ApprovalController;
__decorate([
    (0, common_1.Get)('rules'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'List approval rules' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('documentType')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "listRules", null);
__decorate([
    (0, common_1.Post)('rules'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Create approval rule' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_approval_rule_dto_1.CreateApprovalRuleDto]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "createRule", null);
__decorate([
    (0, common_1.Put)('rules/:id'),
    (0, roles_decorator_1.Roles)(user_entity_1.UserRole.ADMIN, user_entity_1.UserRole.SUPER_ADMIN),
    (0, swagger_1.ApiOperation)({ summary: 'Update approval rule' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "updateRule", null);
__decorate([
    (0, common_1.Get)('eligible-approvers'),
    (0, swagger_1.ApiOperation)({ summary: 'List users eligible to be approvers for a role' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "listEligible", null);
__decorate([
    (0, common_1.Get)('chain/:documentType/:documentId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get approval chain for a document' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('documentType')),
    __param(2, (0, common_1.Param)('documentId', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "getChain", null);
__decorate([
    (0, common_1.Get)('pending'),
    (0, swagger_1.ApiOperation)({ summary: 'List all pending approval records for the tenant' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "pending", null);
__decorate([
    (0, common_1.Get)('pending/mine'),
    (0, swagger_1.ApiOperation)({ summary: 'Pending approvals assigned to current user' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Headers)('X-User-ID')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "mine", null);
__decorate([
    (0, common_1.Post)('records/:id/assign'),
    (0, swagger_1.ApiOperation)({ summary: 'Assign approver to a pending approval record' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "assign", null);
__decorate([
    (0, common_1.Post)('records/:id/approve'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve a record' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)('records/:id/reject'),
    (0, swagger_1.ApiOperation)({ summary: 'Reject a record' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ApprovalController.prototype, "reject", null);
exports.ApprovalController = ApprovalController = __decorate([
    (0, swagger_1.ApiTags)('Approval Matrix'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)({ path: 'approval', version: '1' }),
    __param(1, (0, typeorm_1.InjectRepository)(approval_rule_entity_1.ApprovalRule)),
    __param(2, (0, typeorm_1.InjectRepository)(approval_record_entity_1.ApprovalRecord)),
    __metadata("design:paramtypes", [approval_service_1.ApprovalService,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ApprovalController);
//# sourceMappingURL=approval.controller.js.map