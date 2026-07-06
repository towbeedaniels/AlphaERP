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
exports.ApprovalRule = exports.ApprovalLevelName = exports.ApprovalDocumentType = void 0;
const typeorm_1 = require("typeorm");
var ApprovalDocumentType;
(function (ApprovalDocumentType) {
    ApprovalDocumentType["WORK_REQUEST"] = "work_request";
    ApprovalDocumentType["WORK_ORDER"] = "work_order";
    ApprovalDocumentType["PURCHASE_ORDER"] = "purchase_order";
    ApprovalDocumentType["REQUISITION"] = "requisition";
    ApprovalDocumentType["CONTRACT"] = "contract";
})(ApprovalDocumentType || (exports.ApprovalDocumentType = ApprovalDocumentType = {}));
var ApprovalLevelName;
(function (ApprovalLevelName) {
    ApprovalLevelName["HEAD_OF_DEPARTMENT"] = "head_of_department";
    ApprovalLevelName["MANAGING_DIRECTOR"] = "managing_director";
    ApprovalLevelName["FINANCE_REVIEW"] = "finance_review";
    ApprovalLevelName["CONTRACT_REVIEW"] = "contract_review";
})(ApprovalLevelName || (exports.ApprovalLevelName = ApprovalLevelName = {}));
let ApprovalRule = class ApprovalRule {
};
exports.ApprovalRule = ApprovalRule;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], ApprovalRule.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], ApprovalRule.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'name', length: 200 }),
    __metadata("design:type", String)
], ApprovalRule.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], ApprovalRule.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum', enum: ApprovalDocumentType,
    }),
    __metadata("design:type", String)
], ApprovalRule.prototype, "documentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'amount_min', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], ApprovalRule.prototype, "amountMin", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'amount_max', type: 'decimal', precision: 20, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], ApprovalRule.prototype, "amountMax", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'level_count', type: 'int' }),
    __metadata("design:type", Number)
], ApprovalRule.prototype, "levelCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'level_name_1', type: 'enum', enum: ApprovalLevelName }),
    __metadata("design:type", String)
], ApprovalRule.prototype, "levelName1", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'level_name_2', type: 'enum', enum: ApprovalLevelName, nullable: true }),
    __metadata("design:type", String)
], ApprovalRule.prototype, "levelName2", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'priority', type: 'int', default: 100 }),
    __metadata("design:type", Number)
], ApprovalRule.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], ApprovalRule.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], ApprovalRule.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], ApprovalRule.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], ApprovalRule.prototype, "updatedAt", void 0);
exports.ApprovalRule = ApprovalRule = __decorate([
    (0, typeorm_1.Entity)('approval_rules'),
    (0, typeorm_1.Index)(['tenantId', 'documentType', 'isActive'])
], ApprovalRule);
//# sourceMappingURL=approval-rule.entity.js.map