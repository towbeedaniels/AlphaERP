import { Repository } from 'typeorm';
import { ApprovalRule, ApprovalDocumentType } from '../../database/entities/approval-rule.entity';
import { ApprovalRecord } from '../../database/entities/approval-record.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { TimelineService } from '../timeline/timeline.service';
import { WorkRequest } from '../../database/entities/work-request.entity';
export interface ApprovalChainInput {
    tenantId: string;
    documentType: ApprovalDocumentType;
    documentId: string;
    amount: number;
    createdBy: string;
}
export declare class ApprovalService {
    private ruleRepo;
    private recordRepo;
    private userRepo;
    private wrRepo;
    private timelineService;
    private readonly logger;
    constructor(ruleRepo: Repository<ApprovalRule>, recordRepo: Repository<ApprovalRecord>, userRepo: Repository<User>, wrRepo: Repository<WorkRequest>, timelineService: TimelineService);
    findApplicableRule(tenantId: string, documentType: ApprovalDocumentType, amount: number): Promise<ApprovalRule | null>;
    createChain(input: ApprovalChainInput): Promise<ApprovalRecord[]>;
    listEligibleApprovers(tenantId: string, role: UserRole): Promise<User[]>;
    assignApprover(recordId: string, approverId: string, approverName: string): Promise<ApprovalRecord>;
    approve(recordId: string, deciderId: string, deciderName: string, comment?: string): Promise<{
        record: ApprovalRecord;
        chainComplete: boolean;
    }>;
    reject(recordId: string, deciderId: string, deciderName: string, reason: string): Promise<{
        record: ApprovalRecord;
        chainRejected: boolean;
    }>;
    getChain(tenantId: string, documentType: ApprovalDocumentType, documentId: string): Promise<ApprovalRecord[]>;
    getPendingForApprover(tenantId: string, approverId: string): Promise<ApprovalRecord[]>;
    getPendingForRole(tenantId: string, role: UserRole): Promise<ApprovalRecord[]>;
    getAllPending(tenantId: string): Promise<ApprovalRecord[]>;
    private roleForLevel;
    private toTimelineEntity;
}
