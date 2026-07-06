export declare enum WorkRequestType {
    CORRECTIVE = "corrective",
    PREVENTIVE = "preventive",
    INSTALLATION = "installation",
    INSPECTION = "inspection",
    PROCUREMENT = "procurement"
}
export declare enum WorkRequestPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CRITICAL = "critical",
    EMERGENCY = "emergency"
}
export declare enum WorkRequestStatus {
    DRAFT = "draft",
    SUBMITTED = "submitted",
    UNDER_CP_REVIEW = "under_cp_review",
    UNDER_AUDIT_REVIEW = "under_audit_review",
    PENDING_APPROVAL = "pending_approval",
    APPROVED = "approved",
    REJECTED = "rejected",
    CONVERTED = "converted",
    CANCELLED = "cancelled"
}
export declare class WorkRequest {
    id: string;
    tenantId: string;
    wrNumber: string;
    title: string;
    description: string;
    type: WorkRequestType;
    priority: WorkRequestPriority;
    status: WorkRequestStatus;
    requesterId: string;
    requesterName: string;
    requesterEmail: string;
    requesterPhone: string;
    cpReviewerId: string;
    cpReviewedAt: Date;
    cpComment: string;
    auditorId: string;
    auditedAt: Date;
    auditComment: string;
    siteId: string;
    clientId: string;
    contractId: string;
    assetId: string;
    estimatedAmount: number;
    approvedAmount: number;
    currency: string;
    currentApprovalLevel: number;
    totalApprovalLevels: number;
    convertedToId: string;
    convertedToType: string;
    convertedAt: Date;
    rejectedById: string;
    rejectionReason: string;
    rejectedAt: Date;
    submittedAt: Date;
    approvedAt: Date;
    attachments: string[];
    metadata: Record<string, any>;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
