import { ApprovalService } from './approval.service';
import { CreateApprovalRuleDto } from './dto/create-approval-rule.dto';
import { ApprovalRule, ApprovalDocumentType } from '../../database/entities/approval-rule.entity';
import { Repository } from 'typeorm';
import { UserRole } from '../../database/entities/user.entity';
import { ApprovalRecord } from '../../database/entities/approval-record.entity';
export declare class ApprovalController {
    private readonly service;
    private ruleRepo;
    private recordRepo;
    constructor(service: ApprovalService, ruleRepo: Repository<ApprovalRule>, recordRepo: Repository<ApprovalRecord>);
    listRules(tenantId: string, documentType?: ApprovalDocumentType): Promise<ApprovalRule[]>;
    createRule(dto: CreateApprovalRuleDto): Promise<ApprovalRule>;
    updateRule(tenantId: string, id: string, dto: Partial<ApprovalRule>): Promise<ApprovalRule>;
    listEligible(tenantId: string, role: string): Promise<{
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
        fullName: string;
    }[]>;
    getChain(tenantId: string, documentType: ApprovalDocumentType, documentId: string): Promise<ApprovalRecord[]>;
    pending(tenantId: string): Promise<ApprovalRecord[]>;
    mine(tenantId: string, userId: string): Promise<ApprovalRecord[]>;
    assign(id: string, body: {
        approverId: string;
        approverName: string;
    }): Promise<ApprovalRecord>;
    approve(id: string, body: {
        deciderId: string;
        deciderName: string;
        comment?: string;
    }): Promise<{
        record: ApprovalRecord;
        chainComplete: boolean;
    }>;
    reject(id: string, body: {
        deciderId: string;
        deciderName: string;
        reason: string;
    }): Promise<{
        record: ApprovalRecord;
        chainRejected: boolean;
    }>;
}
