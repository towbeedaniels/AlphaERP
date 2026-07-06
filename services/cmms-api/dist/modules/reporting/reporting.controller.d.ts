import { ReportingService } from './reporting.service';
export declare class ReportingController {
    private readonly service;
    constructor(service: ReportingService);
    getDashboard(tenantId: string, siteId: string, clientId: string, fromStr: string, toStr: string): Promise<{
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
    getWOTrend(tenantId: string, siteId: string, clientId: string, fromStr: string, toStr: string, groupBy?: 'day' | 'week' | 'month'): Promise<any[]>;
    getPortfolio(tenantId: string, siteId: string, clientId: string): Promise<{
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
    exportData(tenantId: string, reportType: string, siteId: string, clientId: string, fromStr: string, toStr: string, format?: 'csv' | 'excel' | 'pdf'): Promise<{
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
