import { ContractsService } from './contracts.service';
export declare class ContractsController {
    private readonly service;
    constructor(service: ContractsService);
    create(tenantId: string, dto: any): Promise<import("../../database/entities/contract.entity").Contract>;
    findAll(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/contract.entity").Contract[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<import("../../database/entities/contract.entity").Contract>;
    update(tenantId: string, id: string, dto: any): Promise<import("../../database/entities/contract.entity").Contract>;
    activate(tenantId: string, id: string, approvedBy: string): Promise<import("../../database/entities/contract.entity").Contract>;
    suspend(tenantId: string, id: string, reason: string, userId: string): Promise<import("../../database/entities/contract.entity").Contract>;
    terminate(tenantId: string, id: string, reason: string, userId: string): Promise<import("../../database/entities/contract.entity").Contract>;
    updateMilestone(tenantId: string, id: string, name: string, status: string, completedBy?: string): Promise<import("../../database/entities/contract.entity").Contract>;
}
