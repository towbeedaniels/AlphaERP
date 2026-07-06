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
exports.WorkRequestsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const work_requests_service_1 = require("./work-requests.service");
const create_work_request_dto_1 = require("./dto/create-work-request.dto");
let WorkRequestsController = class WorkRequestsController {
    constructor(service) {
        this.service = service;
    }
    create(tenantId, dto) {
        return this.service.create({ ...dto, tenantId });
    }
    findAll(tenantId, query) {
        return this.service.findAll(tenantId, query);
    }
    reviewerQueue(tenantId, role) {
        return this.service.listForReviewer(tenantId, role);
    }
    approverQueue(tenantId, role) {
        return this.service.listForApprover(tenantId, role);
    }
    findOne(tenantId, id) {
        return this.service.findOne(tenantId, id);
    }
    update(tenantId, id, dto) {
        return this.service.update(tenantId, id, dto);
    }
    submit(tenantId, id, body) {
        return this.service.submit(tenantId, id, body.actorId, body.actorName);
    }
    cpReview(tenantId, id, body) {
        return this.service.cpReview(tenantId, id, body.actorId, body.actorName, body.accept, body.comment);
    }
    auditReview(tenantId, id, body) {
        return this.service.auditReview(tenantId, id, body.actorId, body.actorName, body.accept, body.comment);
    }
    convert(tenantId, id, body) {
        return this.service.convertToWorkOrder(tenantId, id, body.actorId);
    }
    timeline(tenantId, id) {
        return this.service.getTimeline(tenantId, id);
    }
    approvalChain(tenantId, id) {
        return this.service.getApprovalChain(tenantId, id);
    }
};
exports.WorkRequestsController = WorkRequestsController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a work request' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_work_request_dto_1.CreateWorkRequestDto]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List work requests' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('reviewer-queue'),
    (0, swagger_1.ApiOperation)({ summary: 'List work requests awaiting CP or audit review' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "reviewerQueue", null);
__decorate([
    (0, common_1.Get)('approver-queue'),
    (0, swagger_1.ApiOperation)({ summary: 'List work requests awaiting HOD or MD approval' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)('role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "approverQueue", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get work request by ID' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update work request (only while in editable status)' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, create_work_request_dto_1.UpdateWorkRequestDto]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/submit'),
    (0, swagger_1.ApiOperation)({ summary: 'Submit work request for review' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "submit", null);
__decorate([
    (0, common_1.Post)(':id/cp-review'),
    (0, swagger_1.ApiOperation)({ summary: 'CP review accept or reject' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "cpReview", null);
__decorate([
    (0, common_1.Post)(':id/audit-review'),
    (0, swagger_1.ApiOperation)({ summary: 'Audit review accept or reject' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "auditReview", null);
__decorate([
    (0, common_1.Post)(':id/convert'),
    (0, swagger_1.ApiOperation)({ summary: 'Convert approved work request to a Work Order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "convert", null);
__decorate([
    (0, common_1.Get)(':id/timeline'),
    (0, swagger_1.ApiOperation)({ summary: 'Get timeline for a work request' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "timeline", null);
__decorate([
    (0, common_1.Get)(':id/approval-chain'),
    (0, swagger_1.ApiOperation)({ summary: 'Get approval chain for a work request' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkRequestsController.prototype, "approvalChain", null);
exports.WorkRequestsController = WorkRequestsController = __decorate([
    (0, swagger_1.ApiTags)('Work Requests'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)({ path: 'work-requests', version: '1' }),
    __metadata("design:paramtypes", [work_requests_service_1.WorkRequestsService])
], WorkRequestsController);
//# sourceMappingURL=work-requests.controller.js.map