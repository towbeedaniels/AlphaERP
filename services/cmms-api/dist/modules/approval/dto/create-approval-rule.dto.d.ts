import { ApprovalDocumentType, ApprovalLevelName } from '../../../database/entities/approval-rule.entity';
export declare class CreateApprovalRuleDto {
    tenantId: string;
    name: string;
    description?: string;
    documentType: ApprovalDocumentType;
    amountMin?: number;
    amountMax?: number;
    levelCount: number;
    levelName1: ApprovalLevelName;
    levelName2?: ApprovalLevelName;
    priority?: number;
    isActive?: boolean;
    createdBy: string;
}
