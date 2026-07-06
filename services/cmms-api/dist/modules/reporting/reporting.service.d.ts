import { Repository } from 'typeorm';
import { WorkOrder } from '../../database/entities/work-order.entity';
import { Asset } from '../../database/entities/asset.entity';
import { PmSchedule } from '../../database/entities/pm-schedule.entity';
export declare class ReportingService {
    private woRepo;
    private assetRepo;
    private pmRepo;
    private readonly logger;
    constructor(woRepo: Repository<WorkOrder>, assetRepo: Repository<Asset>, pmRepo: Repository<PmSchedule>);
    getFMDashboard(tenantId: string, query: {
        siteId?: string;
        clientId?: string;
        fromDate: Date;
        toDate: Date;
    }): Promise<{
        period: {
            from: Date;
            to: Date;
        };
        kpis: {
            mttr: {
                value: number;
                unit: string;
                totalDowntimeMinutes: number;
                repairs: number;
            };
            mtbf: {
                value: number;
                unit: string;
                failures: number;
                operatingDays: number;
            };
            pmCompliance: {
                value: number;
                unit: string;
                completed: number;
                total: number;
            };
            backlog: {
                total: number;
                byPriority: Record<string, number>;
                slaBreached: number;
            };
            firstTimeFix: {
                value: number;
                unit: string;
                firstTime: number;
                reopened: number;
                total: number;
            };
            costPerAsset: {
                costPerAsset: number;
                totalMaintenanceCost: number;
                activeAssets: number;
                totalWorkOrders: number;
                avgCostPerWO: number;
            };
        };
        portfolio: {
            totalAssets: number;
            totalReplacementValue: number;
            siteCount: number;
            byCategory: {
                category: any;
                count: number;
            }[];
        };
    }>;
    private computeMTTR;
    private computeMTBF;
    private computePMCompliance;
    private computeBacklog;
    private computeFirstTimeFixRate;
    private computeCostPerAsset;
    private getPortfolioSummary;
    getWOTrend(tenantId: string, query: {
        siteId?: string;
        clientId?: string;
        fromDate: Date;
        toDate: Date;
        groupBy: 'day' | 'week' | 'month';
    }): Promise<any[]>;
    getPortfolioDashboard(tenantId: string, query: {
        siteId?: string;
        clientId?: string;
    }): Promise<{
        summary: {
            totalAssets: number;
            totalReplacementValue: number;
            siteCount: number;
            byCategory: {
                category: any;
                count: number;
            }[];
        };
        alerts: {
            activeWorkOrders: number;
            overduePMTasks: number;
            unassignedWorkOrders: number;
        };
    }>;
    getExportData(tenantId: string, reportType: string, query: {
        fromDate: Date;
        toDate: Date;
        siteId?: string;
        clientId?: string;
        format: 'csv' | 'excel' | 'pdf';
    }): Promise<{
        reportType: string;
        period: {
            from: Date;
            to: Date;
        };
        format: "csv" | "excel" | "pdf";
        recordCount: number;
        data: any[];
    }>;
}
