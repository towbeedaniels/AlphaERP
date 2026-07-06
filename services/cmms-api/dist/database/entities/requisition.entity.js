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
exports.Requisition = exports.RequisitionPriority = exports.RequisitionStatus = void 0;
const typeorm_1 = require("typeorm");
var RequisitionStatus;
(function (RequisitionStatus) {
    RequisitionStatus["DRAFT"] = "draft";
    RequisitionStatus["PENDING_APPROVAL"] = "pending_approval";
    RequisitionStatus["APPROVED"] = "approved";
    RequisitionStatus["REJECTED"] = "rejected";
    RequisitionStatus["ORDERED"] = "ordered";
    RequisitionStatus["CANCELLED"] = "cancelled";
})(RequisitionStatus || (exports.RequisitionStatus = RequisitionStatus = {}));
var RequisitionPriority;
(function (RequisitionPriority) {
    RequisitionPriority["LOW"] = "low";
    RequisitionPriority["MEDIUM"] = "medium";
    RequisitionPriority["HIGH"] = "high";
    RequisitionPriority["EMERGENCY"] = "emergency";
})(RequisitionPriority || (exports.RequisitionPriority = RequisitionPriority = {}));
let Requisition = class Requisition {
};
exports.Requisition = Requisition;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Requisition.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Requisition.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pr_number', length: 50 }),
    __metadata("design:type", String)
], Requisition.prototype, "prNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Requisition.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Requisition.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: RequisitionStatus, default: RequisitionStatus.DRAFT }),
    __metadata("design:type", String)
], Requisition.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: RequisitionPriority, default: RequisitionPriority.MEDIUM }),
    __metadata("design:type", String)
], Requisition.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], Requisition.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_id' }),
    __metadata("design:type", String)
], Requisition.prototype, "clientId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_id', nullable: true }),
    __metadata("design:type", String)
], Requisition.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'work_order_id', nullable: true }),
    __metadata("design:type", String)
], Requisition.prototype, "workOrderId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'requested_by' }),
    __metadata("design:type", String)
], Requisition.prototype, "requestedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'requested_date', type: 'date' }),
    __metadata("design:type", Date)
], Requisition.prototype, "requestedDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'required_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Requisition.prototype, "requiredDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_by', nullable: true }),
    __metadata("design:type", String)
], Requisition.prototype, "approvedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Requisition.prototype, "approvedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rejection_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Requisition.prototype, "rejectionReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_estimated', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Requisition.prototype, "totalEstimated", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'currency', length: 3, default: 'NGN' }),
    __metadata("design:type", String)
], Requisition.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Requisition.prototype, "items", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], Requisition.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], Requisition.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Requisition.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Requisition.prototype, "updatedAt", void 0);
exports.Requisition = Requisition = __decorate([
    (0, typeorm_1.Entity)('requisitions'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'requestedBy'])
], Requisition);
//# sourceMappingURL=requisition.entity.js.map