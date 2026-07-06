export declare enum TimelineEntityType {
    WORK_REQUEST = "work_request",
    WORK_ORDER = "work_order",
    PURCHASE_ORDER = "purchase_order",
    REQUISITION = "requisition",
    CONTRACT = "contract",
    INVOICE = "invoice",
    ASSET = "asset"
}
export declare enum TimelineAction {
    CREATED = "created",
    UPDATED = "updated",
    SUBMITTED = "submitted",
    REVIEW_STARTED = "review_started",
    REVIEWED = "reviewed",
    REVIEW_REJECTED = "review_rejected",
    APPROVAL_REQUESTED = "approval_requested",
    APPROVAL_LEVEL_ASSIGNED = "approval_level_assigned",
    APPROVED = "approved",
    REJECTED = "rejected",
    CONVERTED = "converted",
    ASSIGNED = "assigned",
    STARTED = "started",
    COMPLETED = "completed",
    CANCELLED = "cancelled",
    CLOSED = "closed",
    COMMENT_ADDED = "comment_added",
    STATUS_CHANGED = "status_changed",
    ATTACHMENT_ADDED = "attachment_added",
    INVOICED = "invoiced",
    VENDOR_VALIDATED = "vendor_validated"
}
export declare class DocumentTimeline {
    id: string;
    tenantId: string;
    entityType: TimelineEntityType;
    entityId: string;
    action: TimelineAction;
    actorId: string;
    actorName: string;
    actorRole: string;
    oldStatus: string;
    newStatus: string;
    comment: string;
    metadata: Record<string, any>;
    createdAt: Date;
}
