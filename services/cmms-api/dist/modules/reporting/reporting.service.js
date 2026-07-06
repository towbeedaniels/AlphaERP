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
var ReportingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportingService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const work_order_entity_1 = require("../../database/entities/work-order.entity");
const asset_entity_1 = require("../../database/entities/asset.entity");
const pm_schedule_entity_1 = require("../../database/entities/pm-schedule.entity");
let ReportingService = ReportingService_1 = class ReportingService {
    constructor(woRepo, assetRepo, pmRepo) {
        this.woRepo = woRepo;
        this.assetRepo = assetRepo;
        this.pmRepo = pmRepo;
        this.logger = new common_1.Logger(ReportingService_1.name);
    }
    // ========== FM KPIs ==========
    async getFMDashboard(tenantId, query) {
        const [mttr, mtbf, pmCompliance, backlog, firstTimeFix, costPerAsset, portfolio] = await Promise.all([
            this.computeMTTR(tenantId, query),
            this.computeMTBF(tenantId, query),
            this.computePMCompliance(tenantId, query),
            this.computeBacklog(tenantId, query),
            this.computeFirstTimeFixRate(tenantId, query),
            this.computeCostPerAsset(tenantId, query),
            this.getPortfolioSummary(tenantId, query),
        ]);
        return {
            period: { from: query.fromDate, to: query.toDate },
            kpis: {
                mttr, // Mean Time To Repair (hours)
                mtbf, // Mean Time Between Failures (days)
                pmCompliance, // % PMs completed on schedule
                backlog, // Open WO count
                firstTimeFix, // % WOs fixed first visit
                costPerAsset, // Average maintenance cost per asset
            },
            portfolio,
        };
    }
    // MTTR: Mean Time To Repair = Total downtime / Number of repairs
    async computeMTTR(tenantId, query) {
        const qb = this.woRepo.createQueryBuilder('wo')
            .where('wo.tenantId = :tenantId', { tenantId })
            .andWhere('wo.status IN (:...statuses)', {
            statuses: [work_order_entity_1.WorkOrderStatus.COMPLETED, work_order_entity_1.WorkOrderStatus.CLOSED],
        })
            .andWhere('wo.completedAt BETWEEN :from AND :to', {
            from: query.fromDate, to: query.toDate,
        });
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        const { totalDowntime, repairCount } = await qb
            .select('COALESCE(SUM(wo.downtimeMinutes), 0)', 'totalDowntime')
            .addSelect('COUNT(wo.id)', 'repairCount')
            .getRawOne();
        const repairCountNum = parseInt(repairCount) || 0;
        const mttrHours = repairCountNum > 0
            ? Math.round((parseFloat(totalDowntime) / repairCountNum / 60) * 100) / 100
            : 0;
        return {
            value: mttrHours,
            unit: 'hours',
            totalDowntimeMinutes: parseInt(totalDowntime) || 0,
            repairs: repairCountNum,
        };
    }
    // MTBF: Mean Time Between Failures = Total operating time / Number of failures
    async computeMTBF(tenantId, query) {
        const daysInPeriod = Math.ceil((query.toDate.getTime() - query.fromDate.getTime()) / (1000 * 60 * 60 * 24));
        const qb = this.woRepo.createQueryBuilder('wo')
            .where('wo.tenantId = :tenantId', { tenantId })
            .andWhere('wo.type = :type', { type: 'corrective' })
            .andWhere('wo.status IN (:...statuses)', {
            statuses: [work_order_entity_1.WorkOrderStatus.COMPLETED, work_order_entity_1.WorkOrderStatus.CLOSED],
        })
            .andWhere('wo.createdAt BETWEEN :from AND :to', {
            from: query.fromDate, to: query.toDate,
        });
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        const failureCount = await qb.getCount();
        const mtbfDays = failureCount > 0
            ? Math.round((daysInPeriod / failureCount) * 100) / 100
            : daysInPeriod;
        return {
            value: mtbfDays,
            unit: 'days',
            failures: failureCount,
            operatingDays: daysInPeriod,
        };
    }
    // PM Compliance: % of PM schedules completed on time
    async computePMCompliance(tenantId, query) {
        const qb = this.pmRepo.createQueryBuilder('pm')
            .where('pm.tenantId = :tenantId', { tenantId });
        if (query.siteId)
            qb.andWhere('pm.siteId = :siteId', { siteId: query.siteId });
        const total = await qb.getCount();
        const completed = await qb
            .andWhere('pm.status = :status', { status: pm_schedule_entity_1.PMStatus.COMPLETED })
            .andWhere('pm.lastDoneDate BETWEEN :from AND :to', {
            from: query.fromDate, to: query.toDate,
        })
            .getCount();
        return {
            value: total > 0 ? Math.round((completed / total) * 100) : 0,
            unit: '%',
            completed,
            total,
        };
    }
    // Backlog: Open work orders
    async computeBacklog(tenantId, query) {
        const qb = this.woRepo.createQueryBuilder('wo')
            .where('wo.tenantId = :tenantId', { tenantId })
            .andWhere('wo.status NOT IN (:...closedStatuses)', {
            closedStatuses: [work_order_entity_1.WorkOrderStatus.COMPLETED, work_order_entity_1.WorkOrderStatus.CLOSED, work_order_entity_1.WorkOrderStatus.CANCELLED],
        });
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        if (query.fromDate)
            qb.andWhere('wo.createdAt >= :fromDate', { fromDate: query.fromDate });
        const total = await qb.getCount();
        // Break down by priority
        const byPriority = await qb
            .select('wo.priority', 'priority')
            .addSelect('COUNT(wo.id)', 'count')
            .groupBy('wo.priority')
            .getRawMany();
        const breakdown = { low: 0, medium: 0, high: 0, critical: 0, emergency: 0 };
        byPriority.forEach((p) => {
            if (typeof p.priority === 'string' && p.priority in breakdown) {
                breakdown[p.priority] = parseInt(p.count);
            }
        });
        // SLA breached
        const breached = await this.woRepo.count({
            where: {
                tenantId,
                slaBreached: true,
            },
        });
        return {
            total,
            byPriority: breakdown,
            slaBreached: breached,
        };
    }
    // First-time fix rate: WOs completed on first visit without rework
    async computeFirstTimeFixRate(tenantId, query) {
        // Heuristic: count WOs that were completed without being reopened
        const qb = this.woRepo.createQueryBuilder('wo')
            .where('wo.tenantId = :tenantId', { tenantId })
            .andWhere('wo.status = :status', { status: work_order_entity_1.WorkOrderStatus.COMPLETED })
            .andWhere('wo.completedAt BETWEEN :from AND :to', { from: query.fromDate, to: query.toDate });
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        const total = await qb.getCount();
        // WOs that were reopened (have another WO referencing them)
        const reopened = await this.woRepo.count({
            where: {
                tenantId,
                status: work_order_entity_1.WorkOrderStatus.COMPLETED,
                completedAt: (0, typeorm_2.Between)(query.fromDate, query.toDate),
            },
        });
        const firstTime = Math.max(0, total - reopened);
        return {
            value: total > 0 ? Math.round((firstTime / total) * 100) : 0,
            unit: '%',
            firstTime,
            reopened,
            total,
        };
    }
    // Cost per asset
    async computeCostPerAsset(tenantId, query) {
        const assetCount = await this.assetRepo.count({ where: { tenantId, isActive: true } });
        const qb = this.woRepo.createQueryBuilder('wo')
            .where('wo.tenantId = :tenantId', { tenantId })
            .andWhere('wo.status IN (:...statuses)', {
            statuses: [work_order_entity_1.WorkOrderStatus.COMPLETED, work_order_entity_1.WorkOrderStatus.CLOSED],
        })
            .andWhere('wo.completedAt BETWEEN :from AND :to', { from: query.fromDate, to: query.toDate });
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        const result = await qb
            .select('COALESCE(SUM(wo.totalCost), 0)', 'totalCost')
            .addSelect('COUNT(wo.id)', 'woCount')
            .getRawOne();
        const totalCost = parseFloat(result.totalCost) || 0;
        const woCount = parseInt(result.woCount) || 0;
        return {
            costPerAsset: assetCount > 0 ? Math.round((totalCost / assetCount) * 100) / 100 : 0,
            totalMaintenanceCost: totalCost,
            activeAssets: assetCount,
            totalWorkOrders: woCount,
            avgCostPerWO: woCount > 0 ? Math.round((totalCost / woCount) * 100) / 100 : 0,
        };
    }
    // Portfolio summary
    async getPortfolioSummary(tenantId, query) {
        const qb = this.assetRepo.createQueryBuilder('a')
            .where('a.tenantId = :tenantId', { tenantId });
        if (query.siteId)
            qb.andWhere('a.siteId = :siteId', { siteId: query.siteId });
        if (query.clientId)
            qb.andWhere('a.clientId = :clientId', { clientId: query.clientId });
        const totalAssets = await qb.getCount();
        const totalValue = await qb.select('COALESCE(SUM(a.replacementCost), 0)', 'total').getRawOne();
        // Breakdown by category
        const byCategory = await qb
            .select('a.category', 'category')
            .addSelect('COUNT(a.id)', 'count')
            .groupBy('a.category')
            .getRawMany();
        // Sites count
        const sites = await qb
            .select('COUNT(DISTINCT a.siteId)', 'count')
            .getRawOne();
        return {
            totalAssets,
            totalReplacementValue: parseFloat(totalValue?.total) || 0,
            siteCount: parseInt(sites?.count) || 0,
            byCategory: byCategory.map((c) => ({
                category: c.category,
                count: parseInt(c.count),
            })),
        };
    }
    // ========== WORK ORDER TRENDING ==========
    async getWOTrend(tenantId, query) {
        const dateTrunc = query.groupBy === 'day' ? 'day' :
            query.groupBy === 'week' ? 'week' : 'month';
        const qb = this.woRepo.createQueryBuilder('wo')
            .select(`DATE_TRUNC('${dateTrunc}', wo.createdAt)`, 'period')
            .addSelect('COUNT(wo.id)', 'total')
            .addSelect('SUM(CASE WHEN wo.status = :completed THEN 1 ELSE 0 END)', 'completed')
            .addSelect('SUM(CASE WHEN wo.status = :cancelled THEN 1 ELSE 0 END)', 'cancelled')
            .addSelect('COALESCE(SUM(wo.totalCost), 0)', 'cost')
            .where('wo.tenantId = :tenantId', { tenantId })
            .andWhere('wo.createdAt BETWEEN :from AND :to', { from: query.fromDate, to: query.toDate })
            .setParameter('completed', work_order_entity_1.WorkOrderStatus.COMPLETED)
            .setParameter('cancelled', work_order_entity_1.WorkOrderStatus.CANCELLED)
            .groupBy('period')
            .orderBy('period', 'ASC');
        if (query.siteId)
            qb.andWhere('wo.siteId = :siteId', { siteId: query.siteId });
        if (query.clientId)
            qb.andWhere('wo.clientId = :clientId', { clientId: query.clientId });
        return qb.getRawMany();
    }
    // ========== PORTFOLIO DASHBOARD ==========
    async getPortfolioDashboard(tenantId, query) {
        const portfolio = await this.getPortfolioSummary(tenantId, query);
        const now = new Date();
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const activeWO = await this.woRepo.count({
            where: { tenantId, status: work_order_entity_1.WorkOrderStatus.IN_PROGRESS },
        });
        const overduePM = await this.pmRepo.count({
            where: {
                tenantId,
                status: pm_schedule_entity_1.PMStatus.ACTIVE,
                nextDueDate: (0, typeorm_2.LessThanOrEqual)(now),
            },
        });
        const openWO = await this.woRepo.count({
            where: {
                tenantId,
                status: work_order_entity_1.WorkOrderStatus.PENDING_ASSIGNMENT,
            },
        });
        return {
            summary: portfolio,
            alerts: {
                activeWorkOrders: activeWO,
                overduePMTasks: overduePM,
                unassignedWorkOrders: openWO,
            },
        };
    }
    // ========== EXPORT ==========
    async getExportData(tenantId, reportType, query) {
        let data;
        switch (reportType) {
            case 'work-orders':
                data = await this.woRepo.find({
                    where: {
                        tenantId,
                        createdAt: (0, typeorm_2.Between)(query.fromDate, query.toDate),
                        ...(query.siteId && { siteId: query.siteId }),
                        ...(query.clientId && { clientId: query.clientId }),
                    },
                    order: { createdAt: 'DESC' },
                });
                break;
            case 'assets':
                data = await this.assetRepo.find({
                    where: { tenantId, ...(query.siteId && { siteId: query.siteId }) },
                    order: { name: 'ASC' },
                });
                break;
            case 'pm-schedules':
                data = await this.pmRepo.find({
                    where: { tenantId, ...(query.siteId && { siteId: query.siteId }) },
                    order: { nextDueDate: 'ASC' },
                });
                break;
            default:
                data = [];
        }
        return {
            reportType,
            period: { from: query.fromDate, to: query.toDate },
            format: query.format,
            recordCount: data.length,
            data,
        };
    }
};
exports.ReportingService = ReportingService;
exports.ReportingService = ReportingService = ReportingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(work_order_entity_1.WorkOrder)),
    __param(1, (0, typeorm_1.InjectRepository)(asset_entity_1.Asset)),
    __param(2, (0, typeorm_1.InjectRepository)(pm_schedule_entity_1.PmSchedule)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ReportingService);
//# sourceMappingURL=reporting.service.js.map