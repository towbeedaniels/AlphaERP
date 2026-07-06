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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var PmSchedulingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PmSchedulingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bull_1 = require("@nestjs/bull");
const pm_schedule_entity_1 = require("../../database/entities/pm-schedule.entity");
let PmSchedulingService = PmSchedulingService_1 = class PmSchedulingService {
    constructor(pmRepository, pmQueue) {
        this.pmRepository = pmRepository;
        this.pmQueue = pmQueue;
        this.logger = new common_1.Logger(PmSchedulingService_1.name);
    }
    async create(dto) {
        const schedule = this.pmRepository.create({
            ...dto,
            nextDueDate: this.calculateNextDueDate(dto.triggerType, dto.frequency, dto.customIntervalDays),
            status: pm_schedule_entity_1.PMStatus.ACTIVE,
        });
        const saved = await this.pmRepository.save(schedule);
        await this.pmQueue.add('check-due', { scheduleId: saved.id }, {
            delay: 1000 * 60 * 60, // check hourly
            repeat: { every: 1000 * 60 * 60 },
        });
        return saved;
    }
    async findAll(tenantId, query) {
        const qb = this.pmRepository.createQueryBuilder('pm')
            .where('pm.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('pm.status = :status', { status: query.status });
        if (query.assetId)
            qb.andWhere('pm.assetId = :assetId', { assetId: query.assetId });
        if (query.siteId)
            qb.andWhere('pm.siteId = :siteId', { siteId: query.siteId });
        if (query.triggerType)
            qb.andWhere('pm.triggerType = :triggerType', { triggerType: query.triggerType });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;
        qb.orderBy('pm.nextDueDate', 'ASC').skip(skip).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOne(tenantId, id) {
        const pm = await this.pmRepository.findOne({ where: { id, tenantId } });
        if (!pm)
            throw new common_1.NotFoundException('PM schedule not found');
        return pm;
    }
    async update(tenantId, id, dto) {
        const pm = await this.findOne(tenantId, id);
        Object.assign(pm, { ...dto });
        if (dto.frequency || dto.customIntervalDays) {
            pm.nextDueDate = this.calculateNextDueDate(dto.triggerType || pm.triggerType, dto.frequency || pm.frequency, dto.customIntervalDays || pm.customIntervalDays);
        }
        return this.pmRepository.save(pm);
    }
    async generateWorkOrders(tenantId) {
        const now = new Date();
        const dueSchedules = await this.pmRepository.find({
            where: {
                tenantId,
                status: pm_schedule_entity_1.PMStatus.ACTIVE,
                nextDueDate: (0, typeorm_2.LessThanOrEqual)(now),
                autoGenerateWo: true,
            },
        });
        let generated = 0;
        for (const schedule of dueSchedules) {
            await this.pmQueue.add('generate-wo', {
                scheduleId: schedule.id,
                tenantId,
            });
            generated++;
        }
        return generated;
    }
    calculateNextDueDate(triggerType, frequency, customIntervalDays) {
        const now = new Date();
        switch (triggerType) {
            case pm_schedule_entity_1.PMTriggerType.CALENDAR:
                return this.calculateCalendarNextDue(now, frequency, customIntervalDays);
            case pm_schedule_entity_1.PMTriggerType.METER:
            case pm_schedule_entity_1.PMTriggerType.CONDITION:
                return now; // evaluated dynamically based on meter reading or condition
            default:
                return now;
        }
    }
    calculateCalendarNextDue(now, frequency, customIntervalDays) {
        const next = new Date(now);
        switch (frequency) {
            case pm_schedule_entity_1.PMFrequency.DAILY:
                next.setDate(next.getDate() + 1);
                break;
            case pm_schedule_entity_1.PMFrequency.WEEKLY:
                next.setDate(next.getDate() + 7);
                break;
            case pm_schedule_entity_1.PMFrequency.BIWEEKLY:
                next.setDate(next.getDate() + 14);
                break;
            case pm_schedule_entity_1.PMFrequency.MONTHLY:
                next.setMonth(next.getMonth() + 1);
                break;
            case pm_schedule_entity_1.PMFrequency.QUARTERLY:
                next.setMonth(next.getMonth() + 3);
                break;
            case pm_schedule_entity_1.PMFrequency.SEMI_ANNUAL:
                next.setMonth(next.getMonth() + 6);
                break;
            case pm_schedule_entity_1.PMFrequency.ANNUAL:
                next.setFullYear(next.getFullYear() + 1);
                break;
            case pm_schedule_entity_1.PMFrequency.CUSTOM:
                if (customIntervalDays)
                    next.setDate(next.getDate() + customIntervalDays);
                break;
        }
        return next;
    }
};
exports.PmSchedulingService = PmSchedulingService;
exports.PmSchedulingService = PmSchedulingService = PmSchedulingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(pm_schedule_entity_1.PmSchedule)),
    __param(1, (0, bull_1.InjectQueue)('pm-scheduler')),
    __metadata("design:paramtypes", [typeorm_2.Repository, Object])
], PmSchedulingService);
//# sourceMappingURL=pm-scheduling.service.js.map