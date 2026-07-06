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
exports.PmSchedule = exports.PMStatus = exports.PMTriggerType = exports.PMFrequency = void 0;
const typeorm_1 = require("typeorm");
var PMFrequency;
(function (PMFrequency) {
    PMFrequency["DAILY"] = "daily";
    PMFrequency["WEEKLY"] = "weekly";
    PMFrequency["BIWEEKLY"] = "biweekly";
    PMFrequency["MONTHLY"] = "monthly";
    PMFrequency["QUARTERLY"] = "quarterly";
    PMFrequency["SEMI_ANNUAL"] = "semi_annual";
    PMFrequency["ANNUAL"] = "annual";
    PMFrequency["CUSTOM"] = "custom";
})(PMFrequency || (exports.PMFrequency = PMFrequency = {}));
var PMTriggerType;
(function (PMTriggerType) {
    PMTriggerType["CALENDAR"] = "calendar";
    PMTriggerType["METER"] = "meter";
    PMTriggerType["CONDITION"] = "condition";
})(PMTriggerType || (exports.PMTriggerType = PMTriggerType = {}));
var PMStatus;
(function (PMStatus) {
    PMStatus["ACTIVE"] = "active";
    PMStatus["PAUSED"] = "paused";
    PMStatus["COMPLETED"] = "completed";
    PMStatus["CANCELLED"] = "cancelled";
})(PMStatus || (exports.PMStatus = PMStatus = {}));
let PmSchedule = class PmSchedule {
};
exports.PmSchedule = PmSchedule;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], PmSchedule.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], PmSchedule.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], PmSchedule.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], PmSchedule.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_id' }),
    __metadata("design:type", String)
], PmSchedule.prototype, "assetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], PmSchedule.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_id' }),
    __metadata("design:type", String)
], PmSchedule.prototype, "clientId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PMTriggerType }),
    __metadata("design:type", String)
], PmSchedule.prototype, "triggerType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PMFrequency, nullable: true }),
    __metadata("design:type", String)
], PmSchedule.prototype, "frequency", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'custom_interval_days', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "customIntervalDays", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meter_threshold', type: 'decimal', precision: 20, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "meterThreshold", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meter_type', length: 50, nullable: true }),
    __metadata("design:type", String)
], PmSchedule.prototype, "meterType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'condition_criteria', type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PmSchedule.prototype, "conditionCriteria", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: PMStatus, default: PMStatus.ACTIVE }),
    __metadata("design:type", String)
], PmSchedule.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_done_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], PmSchedule.prototype, "lastDoneDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_meter_reading', type: 'decimal', precision: 20, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "lastMeterReading", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'next_due_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], PmSchedule.prototype, "nextDueDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'next_due_meter', type: 'decimal', precision: 20, scale: 2, nullable: true }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "nextDueMeter", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'estimated_duration_minutes', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "estimatedDurationMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'assigned_team', nullable: true }),
    __metadata("design:type", String)
], PmSchedule.prototype, "assignedTeam", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'task_template_id', nullable: true }),
    __metadata("design:type", String)
], PmSchedule.prototype, "taskTemplateId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], PmSchedule.prototype, "checklist", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'auto_generate_wo', default: true }),
    __metadata("design:type", Boolean)
], PmSchedule.prototype, "autoGenerateWo", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'generate_wo_days_before', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "generateWoDaysBefore", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'sla_hours', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "slaHours", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_wo_generated', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], PmSchedule.prototype, "totalWoGenerated", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], PmSchedule.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], PmSchedule.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], PmSchedule.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], PmSchedule.prototype, "updatedAt", void 0);
exports.PmSchedule = PmSchedule = __decorate([
    (0, typeorm_1.Entity)('pm_schedules'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'assetId']),
    (0, typeorm_1.Index)(['tenantId', 'nextDueDate'])
], PmSchedule);
//# sourceMappingURL=pm-schedule.entity.js.map