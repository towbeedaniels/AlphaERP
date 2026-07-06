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
var TimelineService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimelineService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const document_timeline_entity_1 = require("../../database/entities/document-timeline.entity");
let TimelineService = TimelineService_1 = class TimelineService {
    constructor(timelineRepo) {
        this.timelineRepo = timelineRepo;
        this.logger = new common_1.Logger(TimelineService_1.name);
    }
    async add(entry) {
        const record = this.timelineRepo.create(entry);
        return this.timelineRepo.save(record);
    }
    async getForEntity(tenantId, entityType, entityId) {
        return this.timelineRepo.find({
            where: { tenantId, entityType, entityId },
            order: { createdAt: 'DESC' },
        });
    }
    async getForEntities(tenantId, entityType, entityIds) {
        if (entityIds.length === 0)
            return {};
        const records = await this.timelineRepo
            .createQueryBuilder('t')
            .where('t.tenantId = :tenantId', { tenantId })
            .andWhere('t.entityType = :entityType', { entityType })
            .andWhere('t.entityId IN (:...entityIds)', { entityIds })
            .orderBy('t.createdAt', 'DESC')
            .getMany();
        const grouped = {};
        for (const id of entityIds)
            grouped[id] = [];
        for (const r of records) {
            if (!grouped[r.entityId])
                grouped[r.entityId] = [];
            grouped[r.entityId].push(r);
        }
        return grouped;
    }
};
exports.TimelineService = TimelineService;
exports.TimelineService = TimelineService = TimelineService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(document_timeline_entity_1.DocumentTimeline)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], TimelineService);
//# sourceMappingURL=timeline.service.js.map