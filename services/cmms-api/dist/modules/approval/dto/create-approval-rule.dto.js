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
exports.CreateApprovalRuleDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const approval_rule_entity_1 = require("../../../database/entities/approval-rule.entity");
class CreateApprovalRuleDto {
}
exports.CreateApprovalRuleDto = CreateApprovalRuleDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: approval_rule_entity_1.ApprovalDocumentType }),
    (0, class_validator_1.IsEnum)(approval_rule_entity_1.ApprovalDocumentType),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateApprovalRuleDto.prototype, "amountMin", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)(),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateApprovalRuleDto.prototype, "amountMax", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateApprovalRuleDto.prototype, "levelCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: approval_rule_entity_1.ApprovalLevelName }),
    (0, class_validator_1.IsEnum)(approval_rule_entity_1.ApprovalLevelName),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "levelName1", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ enum: approval_rule_entity_1.ApprovalLevelName }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(approval_rule_entity_1.ApprovalLevelName),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "levelName2", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: 100 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], CreateApprovalRuleDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ default: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateApprovalRuleDto.prototype, "isActive", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateApprovalRuleDto.prototype, "createdBy", void 0);
//# sourceMappingURL=create-approval-rule.dto.js.map