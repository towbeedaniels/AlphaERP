import { Repository } from 'typeorm';
import { Contract, ContractStatus, SLARule } from '../../database/entities/contract.entity';
export declare class ContractsService {
    private contractRepo;
    private readonly logger;
    constructor(contractRepo: Repository<Contract>);
    create(dto: Partial<Contract>): Promise<Contract>;
    findAll(tenantId: string, query: {
        status?: ContractStatus;
        clientId?: string;
        contractType?: string;
        activeOnly?: boolean;
        expiringSoon?: number;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Contract[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<Contract>;
    update(tenantId: string, id: string, dto: Partial<Contract>): Promise<Contract>;
    activate(tenantId: string, id: string, approvedBy: string): Promise<Contract>;
    suspend(tenantId: string, id: string, reason: string, userId: string): Promise<Contract>;
    terminate(tenantId: string, id: string, reason: string, userId: string): Promise<Contract>;
    checkSLA(tenantId: string, contractId: string, priority: string, elapsedMinutes: number): Promise<{
        breached: boolean;
        breaches?: undefined;
        totalPenalty?: undefined;
        slaRule?: undefined;
    } | {
        breached: boolean;
        breaches: string[];
        totalPenalty: number;
        slaRule: SLARule;
    }>;
    updateMilestone(tenantId: string, contractId: string, milestoneName: string, status: string, completedBy?: string): Promise<Contract>;
    getContractsDueForInvoicing(tenantId: string, billingDate: Date): Promise<Contract[]>;
    getContractValuePeriod(contract: Contract, from: Date, to: Date): Promise<number>;
    private prorateValue;
    private getPeriodsPerYear;
    private generateContractNumber;
}
