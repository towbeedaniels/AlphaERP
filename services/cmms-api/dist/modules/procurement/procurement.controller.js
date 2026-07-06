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
exports.ProcurementController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const procurement_service_1 = require("./procurement.service");
let ProcurementController = class ProcurementController {
    constructor(service) {
        this.service = service;
    }
    // ========== SUPPLIERS ==========
    createSupplier(tenantId, dto) {
        return this.service.createSupplier({ ...dto, tenantId });
    }
    findAllSuppliers(tenantId, query) {
        return this.service.findAllSuppliers(tenantId, query);
    }
    findOneSupplier(tenantId, id) {
        return this.service.findOneSupplier(tenantId, id);
    }
    supplierPerformance(tenantId, id) {
        return this.service.getSupplierPerformance(tenantId, id);
    }
    // ========== REQUISITIONS ==========
    createRequisition(tenantId, dto) {
        return this.service.createRequisition({ ...dto, tenantId });
    }
    findAllRequisitions(tenantId, query) {
        return this.service.findAllRequisitions(tenantId, query);
    }
    findOneRequisition(tenantId, id) {
        return this.service.findOneRequisition(tenantId, id);
    }
    approveRequisition(tenantId, id, approvedBy) {
        return this.service.approveRequisition(tenantId, id, approvedBy);
    }
    rejectRequisition(tenantId, id, reason, userId) {
        return this.service.rejectRequisition(tenantId, id, reason, userId);
    }
    // ========== PURCHASE ORDERS ==========
    createPurchaseOrder(tenantId, dto) {
        return this.service.createPurchaseOrder({ ...dto, tenantId });
    }
    findAllPurchaseOrders(tenantId, query) {
        return this.service.findAllPurchaseOrders(tenantId, query);
    }
    findOnePurchaseOrder(tenantId, id) {
        return this.service.findOnePurchaseOrder(tenantId, id);
    }
    approvePO(tenantId, id, approvedBy) {
        return this.service.approvePurchaseOrder(tenantId, id, approvedBy);
    }
    sendPO(tenantId, id) {
        return this.service.sendPurchaseOrder(tenantId, id);
    }
    // ========== GOODS RECEIPTS ==========
    createGoodsReceipt(tenantId, dto) {
        return this.service.createGoodsReceipt({ ...dto, tenantId });
    }
    findAllGoodsReceipts(tenantId, query) {
        return this.service.findAllGoodsReceipts(tenantId, query);
    }
    // ========== THREE-WAY MATCH ==========
    threeWayMatch(tenantId, poId, grId, invoiceAmount) {
        return this.service.threeWayMatch(tenantId, poId, grId, invoiceAmount);
    }
};
exports.ProcurementController = ProcurementController;
__decorate([
    (0, common_1.Post)('suppliers'),
    (0, swagger_1.ApiOperation)({ summary: 'Create supplier' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "createSupplier", null);
__decorate([
    (0, common_1.Get)('suppliers'),
    (0, swagger_1.ApiOperation)({ summary: 'List suppliers' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findAllSuppliers", null);
__decorate([
    (0, common_1.Get)('suppliers/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get supplier' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findOneSupplier", null);
__decorate([
    (0, common_1.Get)('suppliers/:id/performance'),
    (0, swagger_1.ApiOperation)({ summary: 'Get supplier performance metrics' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "supplierPerformance", null);
__decorate([
    (0, common_1.Post)('requisitions'),
    (0, swagger_1.ApiOperation)({ summary: 'Create purchase requisition' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "createRequisition", null);
__decorate([
    (0, common_1.Get)('requisitions'),
    (0, swagger_1.ApiOperation)({ summary: 'List requisitions' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findAllRequisitions", null);
__decorate([
    (0, common_1.Get)('requisitions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get requisition' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findOneRequisition", null);
__decorate([
    (0, common_1.Post)('requisitions/:id/approve'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Approve requisition' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('approved_by')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "approveRequisition", null);
__decorate([
    (0, common_1.Post)('requisitions/:id/reject'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Reject requisition' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('reason')),
    __param(3, (0, common_1.Body)('user_id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "rejectRequisition", null);
__decorate([
    (0, common_1.Post)('purchase-orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Create purchase order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "createPurchaseOrder", null);
__decorate([
    (0, common_1.Get)('purchase-orders'),
    (0, swagger_1.ApiOperation)({ summary: 'List purchase orders' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findAllPurchaseOrders", null);
__decorate([
    (0, common_1.Get)('purchase-orders/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get purchase order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findOnePurchaseOrder", null);
__decorate([
    (0, common_1.Post)('purchase-orders/:id/approve'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Approve purchase order' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)('approved_by')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "approvePO", null);
__decorate([
    (0, common_1.Post)('purchase-orders/:id/send'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Mark PO as sent to supplier' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "sendPO", null);
__decorate([
    (0, common_1.Post)('goods-receipts'),
    (0, swagger_1.ApiOperation)({ summary: 'Create goods receipt' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "createGoodsReceipt", null);
__decorate([
    (0, common_1.Get)('goods-receipts'),
    (0, swagger_1.ApiOperation)({ summary: 'List goods receipts' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "findAllGoodsReceipts", null);
__decorate([
    (0, common_1.Post)('three-way-match'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Execute three-way match (PO x GRN x Invoice)' }),
    __param(0, (0, common_1.Headers)('X-Tenant-ID')),
    __param(1, (0, common_1.Body)('po_id')),
    __param(2, (0, common_1.Body)('gr_id')),
    __param(3, (0, common_1.Body)('invoice_amount')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, Number]),
    __metadata("design:returntype", void 0)
], ProcurementController.prototype, "threeWayMatch", null);
exports.ProcurementController = ProcurementController = __decorate([
    (0, swagger_1.ApiTags)('Procurement'),
    (0, common_1.Controller)({ path: 'procurement', version: '1' }),
    __metadata("design:paramtypes", [procurement_service_1.ProcurementService])
], ProcurementController);
//# sourceMappingURL=procurement.controller.js.map