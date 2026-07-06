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
exports.WorkRequest = exports.WorkRequestStatus = exports.WorkRequestPriority = exports.WorkRequestType = void 0;
const typeorm_1 = require("typeorm");
var WorkRequestType;
(function (WorkRequestType) {
    WorkRequestType["CORRECTIVE"] = "corrective";
    WorkRequestType["PREVENTIVE"] = "preventive";
    WorkRequestType["INSTALLATION"] = "installation";
    WorkRequestType["INSPECTION"] = "inspection";
    WorkRequestType["PROCUREMENT"] = "procurement";
})(WorkRequestType || (exports.WorkRequestType = WorkRequestType = {}));
var WorkRequestPriority;
(function (WorkRequestPriority) {
    WorkRequestPriority["LOW"] = "low";
    WorkRequestPriority["MEDIUM"] = "medium";
    WorkRequestPriority["HIGH"] = "high";
    WorkRequestPriority["CRITICAL"] = "critical";
    WorkRequestPriority["EMERGENCY"] = "emergency";
})(WorkRequestPriority || (exports.WorkRequestPriority = WorkRequestPriority = {}));
var WorkRequestStatus;
(function (WorkRequestStatus) {
    WorkRequestStatus["DRAFT"] = "draft";
    WorkRequestStatus["SUBMITTED"] = "submitted";
    WorkRequestStatus["UNDER_CP_REVIEW"] = "under_cp_review";
    WorkRequestStatus["UNDER_AUDIT_REVIEW"] = "under_audit_review";
    WorkRequestStatus["PENDING_APPROVAL"] = "pending_approval";
    WorkRequestStatus["APPROVED"] = "approved";
    WorkRequestStatus["REJECTED"] = "rejected";
    WorkRequestStatus["CONVERTED"] = "converted";
    WorkRequestStatus["CANCELLED"] = "cancelled";
})(WorkRequestStatus || (exports.WorkRequestStatus = WorkRequestStatus = {}));
let WorkRequest = class WorkRequest {
};
exports.WorkRequest = WorkRequest;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], WorkRequest.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], WorkRequest.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'wr_number', length: 50 }),
    __metadata("design:type", String)
], WorkRequest.prototype, "wrNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], WorkRequest.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], WorkRequest.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: WorkRequestType, default: WorkRequestType.CORRECTIVE }),
    __metadata("design:type", String)
], WorkRequest.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: WorkRequestPriority, default: WorkRequestPriority.MEDIUM }),
    __metadata("design:type", String)
], WorkRequest.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: WorkRequestStatus, default: WorkRequestStatus.DRAFT,
    }),
    __metadata("design:type", String)
], WorkRequest.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'requester_id' }),
    __metadata("design:type", String)
], WorkRequest.prototype, "requesterId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'requester_name', length: 200 }),
    __metadata("design:type", String)
], WorkRequest.prototype, "requesterName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'requester_email', length: 200, nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "requesterEmail", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'requester_phone', length: 50, nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "requesterPhone", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cp_reviewer_id', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "cpReviewerId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cp_reviewed_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "cpReviewedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'cp_comment', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "cpComment", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'auditor_id', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "auditorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'audited_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "auditedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'audit_comment', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "auditComment", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], WorkRequest.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_id' }),
    __metadata("design:type", String)
], WorkRequest.prototype, "clientId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contract_id', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "contractId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_id', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'estimated_amount', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkRequest.prototype, "estimatedAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_amount', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], WorkRequest.prototype, "approvedAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'currency', length: 3, default: 'NGN' }),
    __metadata("design:type", String)
], WorkRequest.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_approval_level', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WorkRequest.prototype, "currentApprovalLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_approval_levels', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], WorkRequest.prototype, "totalApprovalLevels", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'converted_to_id', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "convertedToId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'converted_to_type', length: 50, nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "convertedToType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'converted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "convertedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rejected_by_id', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "rejectedById", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rejection_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "rejectionReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'rejected_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "rejectedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'submitted_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "submittedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "approvedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], WorkRequest.prototype, "attachments", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], WorkRequest.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], WorkRequest.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], WorkRequest.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], WorkRequest.prototype, "updatedAt", void 0);
exports.WorkRequest = WorkRequest = __decorate([
    (0, typeorm_1.Entity)('work_requests'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'requesterId']),
    (0, typeorm_1.Index)(['tenantId', 'wrNumber'], { unique: true }),
    (0, typeorm_1.Index)(['tenantId', 'type'])
], WorkRequest);
//# sourceMappingURL=work-request.entity.js.map