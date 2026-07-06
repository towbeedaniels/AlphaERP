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
var PmSchedulerProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PmSchedulerProcessor = void 0;
const bull_1 = require("@nestjs/bull");
const common_1 = require("@nestjs/common");
let PmSchedulerProcessor = PmSchedulerProcessor_1 = class PmSchedulerProcessor {
    constructor() {
        this.logger = new common_1.Logger(PmSchedulerProcessor_1.name);
    }
    async handleCheckDue(job) {
        this.logger.log(`Checking due PM schedules`);
        // TODO: Query schedules where nextDueDate <= now
        // Generate work orders for each due schedule
    }
    async handleGenerateWo(job) {
        this.logger.log(`Generating PM work order for schedule ${job.data.scheduleId}`);
        // TODO:
        // 1. Load PM schedule with asset/site/client info
        // 2. Create work order from template
        // 3. Assign to default team
        // 4. Update PM schedule: lastDoneDate, nextDueDate, totalWoGenerated++
    }
};
exports.PmSchedulerProcessor = PmSchedulerProcessor;
__decorate([
    (0, bull_1.Process)('check-due'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PmSchedulerProcessor.prototype, "handleCheckDue", null);
__decorate([
    (0, bull_1.Process)('generate-wo'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PmSchedulerProcessor.prototype, "handleGenerateWo", null);
exports.PmSchedulerProcessor = PmSchedulerProcessor = PmSchedulerProcessor_1 = __decorate([
    (0, bull_1.Processor)('pm-scheduler')
], PmSchedulerProcessor);
//# sourceMappingURL=pm-scheduler.processor.js.map