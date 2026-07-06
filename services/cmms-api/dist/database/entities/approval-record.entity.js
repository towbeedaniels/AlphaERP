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
exports.ApprovalRecord = exports.ApprovalRecordStatus = void 0;
const typeorm_1 = require("typeorm");
const approval_rule_entity_1 = require("./approval-rule.entity");
var ApprovalRecordStatus;
(function (ApprovalRecordStatus) {
    ApprovalRecordStatus["PENDING"] = "pending";
    ApprovalRecordStatus["APPROVED"] = "approved";
    ApprovalRecordStatus["REJECTED"] = "rejected";
    ApprovalRecordStatus["SKIPPED"] = "skipped";
})(ApprovalRecordStatus || (exports.ApprovalRecordStatus = ApprovalRecordStatus = {}));
let ApprovalRecord = class ApprovalRecord {
};
exports.ApprovalRecord = ApprovalRecord;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: approval_rule_entity_1.ApprovalDocumentType,
    }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'document_id' }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "documentId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], ApprovalRecord.prototype, "level", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: approval_rule_entity_1.ApprovalLevelName,
    }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "levelName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assigned_approver_id', nullable: true }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "assignedApproverId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assigned_approver_name', length: 200, nullable: true }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "assignedApproverName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'required_role', length: 50, nullable: true }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "requiredRole", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'amount_threshold', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], ApprovalRecord.prototype, "amountThreshold", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: ApprovalRecordStatus, default: ApprovalRecordStatus.PENDING,
    }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'decided_by_id', nullable: true }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "decidedById", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'decided_by_name', length: 200, nullable: true }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "decidedByName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ApprovalRecord.prototype, "comment", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'decided_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], ApprovalRecord.prototype, "decidedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'due_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], ApprovalRecord.prototype, "dueAt", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ApprovalRecord.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ApprovalRecord.prototype, "updatedAt", void 0);
exports.ApprovalRecord = ApprovalRecord = __decorate([
    (0, typeorm_1.Entity)('approval_records'),
    (0, typeorm_1.Index)(['tenantId', 'documentType', 'documentId']),
    (0, typeorm_1.Index)(['tenantId', 'assignedApproverId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'status'])
], ApprovalRecord);
//# sourceMappingURL=approval-record.entity.js.map