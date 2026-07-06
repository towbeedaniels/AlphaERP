export declare enum WorkOrderStatus {
    DRAFT = "draft",
    PENDING_ASSIGNMENT = "pending_assignment",
    ASSIGNED = "assigned",
    IN_PROGRESS = "in_progress",
    ON_HOLD = "on_hold",
    PENDING_APPROVAL = "pending_approval",
    COMPLETED = "completed",
    CANCELLED = "cancelled",
    CLOSED = "closed"
}
export declare enum WorkOrderPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CRITICAL = "critical",
    EMERGENCY = "emergency"
}
export declare enum WorkOrderType {
    CORRECTIVE = "corrective",
    PREVENTIVE = "preventive",
    PREDICTIVE = "predictive",
    EMERGENCY = "emergency",
    INSPECTION = "inspection",
    INSTALLATION = "installation",
    CUSTOMER_REQUEST = "customer_request"
}
export declare class WorkOrder {
    id: string;
    tenantId: string;
    woNumber: string;
    title: string;
    description: string;
    status: WorkOrderStatus;
    type: WorkOrderType;
    priority: WorkOrderPriority;
    assetId: string;
    siteId: string;
    clientId: string;
    contractId: string;
    reportedBy: string;
    assignedTo: string;
    assignedTeam: string;
    scheduledStart: Date;
    scheduledEnd: Date;
    startedAt: Date;
    completedAt: Date;
    actualLaborHours: number;
    laborCost: number;
    partsCost: number;
    subconCost: number;
    otherCost: number;
    totalCost: number;
    resolutionNotes: string;
    causeCategory: string;
    failureCode: string;
    downtimeMinutes: number;
    slaDeadline: Date;
    slaBreached: boolean;
    slaPenalty: number;
    pmScheduleId: string;
    invoiceId: string;
    invoiceNumber: string;
    isInvoiced: boolean;
    isVendorValidated: boolean;
    vendorValidatedBy: string;
    vendorValidatedAt: Date;
    checklist: Record<string, any>;
    signature: Record<string, any>;
    photos: string[];
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
    completedBy: string;
    approvedBy: string;
    approvedAt: Date;
}
