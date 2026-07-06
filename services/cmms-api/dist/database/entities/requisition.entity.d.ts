export declare enum RequisitionStatus {
    DRAFT = "draft",
    PENDING_APPROVAL = "pending_approval",
    APPROVED = "approved",
    REJECTED = "rejected",
    ORDERED = "ordered",
    CANCELLED = "cancelled"
}
export declare enum RequisitionPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    EMERGENCY = "emergency"
}
export declare class Requisition {
    id: string;
    tenantId: string;
    prNumber: string;
    title: string;
    description: string;
    status: RequisitionStatus;
    priority: RequisitionPriority;
    siteId: string;
    clientId: string;
    assetId: string;
    workOrderId: string;
    requestedBy: string;
    requestedDate: Date;
    requiredDate: Date;
    approvedBy: string;
    approvedAt: Date;
    rejectionReason: string;
    totalEstimated: number;
    currency: string;
    items: RequisitionItem[];
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface RequisitionItem {
    lineNumber: number;
    description: string;
    category: string;
    quantity: number;
    unit: string;
    estimatedUnitPrice: number;
    estimatedTotal: number;
    notes?: string;
    inventoryItemId?: string;
    suggestedSupplierId?: string;
}
