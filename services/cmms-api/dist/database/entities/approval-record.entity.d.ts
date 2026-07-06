import { ApprovalDocumentType, ApprovalLevelName } from './approval-rule.entity';
export declare enum ApprovalRecordStatus {
    PENDING = "pending",
    APPROVED = "approved",
    REJECTED = "rejected",
    SKIPPED = "skipped"
}
export declare class ApprovalRecord {
    id: string;
    tenantId: string;
    documentType: ApprovalDocumentType;
    documentId: string;
    level: number;
    levelName: ApprovalLevelName;
    assignedApproverId: string;
    assignedApproverName: string;
    requiredRole: string;
    amountThreshold: number;
    status: ApprovalRecordStatus;
    decidedById: string;
    decidedByName: string;
    comment: string;
    decidedAt: Date;
    dueAt: Date;
    createdAt: Date;
    updatedAt: Date;
}
