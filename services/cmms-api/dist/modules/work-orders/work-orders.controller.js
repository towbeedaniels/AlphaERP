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
exports.WorkOrdersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const work_orders_service_1 = require("./work-orders.service");
const create_work_order_dto_1 = require("./dto/create-work-order.dto");
const update_work_order_dto_1 = require("./dto/update-work-order.dto");
const complete_work_order_dto_1 = require("./dto/complete-work-order.dto");
let WorkOrdersController = class WorkOrdersController {
    constructor(service) {
        this.service = service;
    }
    create(tenantId, dto) {
        return this.service.create({ ...dto, tenantId });
    }
    findAll(tenantId, query) {
        const filters = { ...query };
        if (query.is_invoiced !== undefined) {
            filters.isInvoiced = query.is_invoiced === 'true' || query.is_invoiced === true;
        }
        if (query.is_vendor_validated !== undefined) {
            filters.isVendorValidated = query.is_vendor_validated === 'true' || query.is_vendor_validated === true;
        }
        return this.service.findAll(tenantId, filters);
    }
    findOne(tenantId, id) {
        return this.service.findOne(tenantId, id);
    }
    update(tenantId, id, dto) {
        return this.service.update(tenantId, id, dto);
    }
    assign(tenantId, id, assignedTo, assignedTeam) {
        return this.service.assign(tenantId, id, assignedTo, assignedTeam);
    }
    startWork(tenantId, id, userId) {
        return this.service.startWork(tenantId, id, userId);
    }
    complete(tenantId, id, dto) {
        return this.service.complete(tenantId, id, dto);
    }
    approve(tenantId, id, approvedBy, actorName) {
        return this.service.approve(tenantId, id, approvedBy, actorName);
    }
    cancel(tenantId, id, reason, userId) {
        return this.service.cancel(tenantId, id, reason, userId);
    }
    validateVendor(tenantId, id, validatedBy, actorName) {
        return this.service.markVendorValidated(tenantId, id, validatedBy, actorName);
    }
    generateInvoice(tenantId, id, actorId, actorName) {
        return this.service.generateInvoice(tenantId, id, actorId, actorName);
    }
};
exports.WorkOrdersController = WorkOrdersController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a work order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_work_order_dto_1.CreateWorkOrderDto]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List work orders' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get work order by ID' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update work order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, update_work_order_dto_1.UpdateWorkOrderDto]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/assign'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Assign work order to technician' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('assigned_to')),
    __param(3, (0, common_1.Body)('assigned_team')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "assign", null);
__decorate([
    (0, common_1.Post)(':id/start'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Start work on work order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('user_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "startWork", null);
__decorate([
    (0, common_1.Post)(':id/complete'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Complete work order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, complete_work_order_dto_1.CompleteWorkOrderDto]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "complete", null);
__decorate([
    (0, common_1.Post)(':id/approve'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Approve completed work order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('approved_by')),
    __param(3, (0, common_1.Body)('actor_name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "approve", null);
__decorate([
    (0, common_1.Post)(':id/cancel'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Cancel work order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('reason')),
    __param(3, (0, common_1.Body)('user_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "cancel", null);
__decorate([
    (0, common_1.Post)(':id/validate-vendor'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Mark work order as vendor-validated (procurement)' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('validated_by')),
    __param(3, (0, common_1.Body)('actor_name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "validateVendor", null);
__decorate([
    (0, common_1.Post)(':id/generate-invoice'),
    (0, common_1.HttpCode)(common_1.HttpStatus.ACCEPTED),
    (0, swagger_1.ApiOperation)({ summary: 'Generate invoice for completed work order (finance)' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('actor_id')),
    __param(3, (0, common_1.Body)('actor_name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], WorkOrdersController.prototype, "generateInvoice", null);
exports.WorkOrdersController = WorkOrdersController = __decorate([
    (0, swagger_1.ApiTags)('Work Orders'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)({ path: 'work-orders', version: '1' }),
    __metadata("design:paramtypes", [work_orders_service_1.WorkOrdersService])
], WorkOrdersController);
//# sourceMappingURL=work-orders.controller.js.map