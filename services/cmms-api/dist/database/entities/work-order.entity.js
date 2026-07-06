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
exports.WorkOrder = exports.WorkOrderType = exports.WorkOrderPriority = exports.WorkOrderStatus = void 0;
const typeorm_1 = require("typeorm");
var WorkOrderStatus;
(function (WorkOrderStatus) {
    WorkOrderStatus["DRAFT"] = "draft";
    WorkOrderStatus["PENDING_ASSIGNMENT"] = "pending_assignment";
    WorkOrderStatus["ASSIGNED"] = "assigned";
    WorkOrderStatus["IN_PROGRESS"] = "in_progress";
    WorkOrderStatus["ON_HOLD"] = "on_hold";
    WorkOrderStatus["PENDING_APPROVAL"] = "pending_approval";
    WorkOrderStatus["COMPLETED"] = "completed";
    WorkOrderStatus["CANCELLED"] = "cancelled";
    WorkOrderStatus["CLOSED"] = "closed";
})(WorkOrderStatus || (exports.WorkOrderStatus = WorkOrderStatus = {}));
var WorkOrderPriority;
(function (WorkOrderPriority) {
    WorkOrderPriority["LOW"] = "low";
    WorkOrderPriority["MEDIUM"] = "medium";
    WorkOrderPriority["HIGH"] = "high";
    WorkOrderPriority["CRITICAL"] = "critical";
    WorkOrderPriority["EMERGENCY"] = "emergency";
})(WorkOrderPriority || (exports.WorkOrderPriority = WorkOrderPriority = {}));
var WorkOrderType;
(function (WorkOrderType) {
    WorkOrderType["CORRECTIVE"] = "corrective";
    WorkOrderType["PREVENTIVE"] = "preventive";
    WorkOrderType["PREDICTIVE"] = "predictive";
    WorkOrderType["EMERGENCY"] = "emergency";
    WorkOrderType["INSPECTION"] = "inspection";
    WorkOrderType["INSTALLATION"] = "installation";
    WorkOrderType["CUSTOMER_REQUEST"] = "customer_request";
})(WorkOrderType || (exports.WorkOrderType = WorkOrderType = {}));
let WorkOrder = class WorkOrder {
};
exports.WorkOrder = WorkOrder;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], WorkOrder.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], WorkOrder.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'wo_number', length: 50 }),
    __metadata("design:type", String)
], WorkOrder.prototype, "woNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], WorkOrder.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: WorkOrderStatus,
        default: WorkOrderStatus.DRAFT,
    }),
    __metadata("design:type", String)
], WorkOrder.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: WorkOrderType,
        default: WorkOrderType.CORRECTIVE,
    }),
    __metadata("design:type", String)
], WorkOrder.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: WorkOrderPriority,
        default: WorkOrderPriority.MEDIUM,
    }),
    __metadata("design:type", String)
], WorkOrder.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_id', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], WorkOrder.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_id' }),
    __metadata("design:type", String)
], WorkOrder.prototype, "clientId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contract_id', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "contractId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reported_by', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "reportedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assigned_to', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "assignedTo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assigned_team', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "assignedTeam", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scheduled_start', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "scheduledStart", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scheduled_end', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "scheduledEnd", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'started_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "startedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'completed_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'actual_labor_hours', type: 'decimal', precision: 10, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "actualLaborHours", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'labor_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "laborCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'parts_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "partsCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'subcon_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "subconCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'other_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "otherCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "totalCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'resolution_notes', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "resolutionNotes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cause_category', length: 100, nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "causeCategory", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'failure_code', length: 50, nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "failureCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'downtime_minutes', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "downtimeMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sla_deadline', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "slaDeadline", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sla_breached', default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "slaBreached", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sla_penalty', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkOrder.prototype, "slaPenalty", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pm_schedule_id', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "pmScheduleId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'invoice_id', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "invoiceId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'invoice_number', length: 50, nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "invoiceNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_invoiced', default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "isInvoiced", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_vendor_validated', default: false }),
    __metadata("design:type", Boolean)
], WorkOrder.prototype, "isVendorValidated", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'vendor_validated_by', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "vendorValidatedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'vendor_validated_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "vendorValidatedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WorkOrder.prototype, "checklist", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WorkOrder.prototype, "signature", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], WorkOrder.prototype, "photos", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], WorkOrder.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'completed_by', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "completedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_by', nullable: true }),
    __metadata("design:type", String)
], WorkOrder.prototype, "approvedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkOrder.prototype, "approvedAt", void 0);
exports.WorkOrder = WorkOrder = __decorate([
    (0, typeorm_1.Entity)('work_orders'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'assignedTo']),
    (0, typeorm_1.Index)(['tenantId', 'assetId']),
    (0, typeorm_1.Index)(['tenantId', 'siteId']),
    (0, typeorm_1.Index)(['tenantId', 'woNumber'], { unique: true })
], WorkOrder);
//# sourceMappingURL=work-order.entity.js.map