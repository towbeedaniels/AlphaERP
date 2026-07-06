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
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoodsReceipt = exports.GoodsReceiptStatus = void 0;
const typeorm_1 = require("typeorm");
var GoodsReceiptStatus;
(function (GoodsReceiptStatus) {
    GoodsReceiptStatus["DRAFT"] = "draft";
    GoodsReceiptStatus["COMPLETED"] = "completed";
    GoodsReceiptStatus["REJECTED"] = "rejected";
})(GoodsReceiptStatus || (exports.GoodsReceiptStatus = GoodsReceiptStatus = {}));
let GoodsReceipt = class GoodsReceipt {
};
exports.GoodsReceipt = GoodsReceipt;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'grn_number', length: 50 }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "grnNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_order_id' }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "purchaseOrderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'supplier_id' }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "supplierId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'received_date', type: 'date' }),
    __metadata("design:type", Date)
], GoodsReceipt.prototype, "receivedDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: GoodsReceiptStatus, default: GoodsReceiptStatus.COMPLETED }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'receipt_note', type: 'text', nullable: true }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "receiptNote", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'delivery_note_ref', length: 100, nullable: true }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "deliveryNoteRef", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'received_by' }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "receivedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'inspected_by', nullable: true }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "inspectedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'inspection_notes', type: 'text', nullable: true }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "inspectionNotes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'inspection_passed', nullable: true }),
    __metadata("design:type", Boolean)
], GoodsReceipt.prototype, "inspectionPassed", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], GoodsReceipt.prototype, "items", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], GoodsReceipt.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], GoodsReceipt.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], GoodsReceipt.prototype, "updatedAt", void 0);
exports.GoodsReceipt = GoodsReceipt = __decorate([
    (0, typeorm_1.Entity)('goods_receipts'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'purchaseOrderId'])
], GoodsReceipt);
//# sourceMappingURL=goods-receipt.entity.js.map