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
exports.Contract = exports.SLAViolationAction = exports.ContractStatus = exports.ContractType = void 0;
const typeorm_1 = require("typeorm");
var ContractType;
(function (ContractType) {
    ContractType["FIXED_PRICE"] = "fixed_price";
    ContractType["LUMP_SUM"] = "lump_sum";
    ContractType["TIME_MATERIALS"] = "time_materials";
    ContractType["PER_VISIT"] = "per_visit";
    ContractType["MANAGED_SERVICE"] = "managed_service";
})(ContractType || (exports.ContractType = ContractType = {}));
var ContractStatus;
(function (ContractStatus) {
    ContractStatus["DRAFT"] = "draft";
    ContractStatus["PENDING_APPROVAL"] = "pending_approval";
    ContractStatus["ACTIVE"] = "active";
    ContractStatus["SUSPENDED"] = "suspended";
    ContractStatus["EXPIRED"] = "expired";
    ContractStatus["TERMINATED"] = "terminated";
})(ContractStatus || (exports.ContractStatus = ContractStatus = {}));
var SLAViolationAction;
(function (SLAViolationAction) {
    SLAViolationAction["CREDIT"] = "credit";
    SLAViolationAction["PENALTY"] = "penalty";
    SLAViolationAction["ESCALATION"] = "escalation";
    SLAViolationAction["TERMINATION"] = "termination";
})(SLAViolationAction || (exports.SLAViolationAction = SLAViolationAction = {}));
let Contract = class Contract {
};
exports.Contract = Contract;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Contract.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Contract.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'contract_number', length: 50 }),
    __metadata("design:type", String)
], Contract.prototype, "contractNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Contract.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Contract.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ContractType }),
    __metadata("design:type", String)
], Contract.prototype, "contractType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: ContractStatus, default: ContractStatus.DRAFT }),
    __metadata("design:type", String)
], Contract.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_id' }),
    __metadata("design:type", String)
], Contract.prototype, "clientId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_ids', type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Contract.prototype, "siteIds", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_ids', type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Contract.prototype, "assetIds", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'date' }),
    __metadata("design:type", Date)
], Contract.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_date', type: 'date' }),
    __metadata("design:type", Date)
], Contract.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'renewal_type', length: 20, default: 'auto' }),
    __metadata("design:type", String)
], Contract.prototype, "renewalType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'notice_period_days', type: 'int', default: 30 }),
    __metadata("design:type", Number)
], Contract.prototype, "noticePeriodDays", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'billing_frequency', length: 20, default: 'monthly' }),
    __metadata("design:type", String)
], Contract.prototype, "billingFrequency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Contract.prototype, "contractValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 3, default: 'NGN' }),
    __metadata("design:type", String)
], Contract.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Contract.prototype, "rateCard", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Contract.prototype, "slaRules", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Contract.prototype, "milestones", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], Contract.prototype, "penaltyRules", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'invoice_trigger', length: 30, default: 'monthly' }),
    __metadata("design:type", String)
], Contract.prototype, "invoiceTrigger", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'day_of_month', type: 'int', default: 1 }),
    __metadata("design:type", Number)
], Contract.prototype, "dayOfMonth", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_by', nullable: true }),
    __metadata("design:type", String)
], Contract.prototype, "approvedBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'approved_at', type: 'timestamptz', nullable: true }),
    __metadata("design:type", Date)
], Contract.prototype, "approvedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'termination_reason', type: 'text', nullable: true }),
    __metadata("design:type", String)
], Contract.prototype, "terminationReason", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sla_credits_issued', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Contract.prototype, "slaCreditsIssued", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sla_penalties_incurred', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Contract.prototype, "slaPenaltiesIncurred", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Contract.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], Contract.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], Contract.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Contract.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Contract.prototype, "updatedAt", void 0);
exports.Contract = Contract = __decorate([
    (0, typeorm_1.Entity)('contracts'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'clientId']),
    (0, typeorm_1.Index)(['tenantId', 'contractNumber'], { unique: true })
], Contract);
//# sourceMappingURL=contract.entity.js.map