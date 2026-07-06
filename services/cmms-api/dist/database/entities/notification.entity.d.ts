export declare enum NotificationChannel {
    EMAIL = "email",
    SMS = "sms",
    PUSH = "push",
    IN_APP = "in_app"
}
export declare enum NotificationStatus {
    PENDING = "pending",
    SENT = "sent",
    FAILED = "failed",
    READ = "read"
}
export declare enum NotificationEvent {
    WO_ASSIGNED = "wo_assigned",
    WO_COMPLETED = "wo_completed",
    WO_APPROVED = "wo_approved",
    SLA_BREACHED = "sla_breached",
    PM_DUE = "pm_due",
    INVOICE_GENERATED = "invoice_generated",
    PAYMENT_RECEIVED = "payment_received",
    APPROVAL_NEEDED = "approval_needed",
    CONTRACT_EXPIRING = "contract_expiring",
    LOW_STOCK = "low_stock",
    REQUEST_SUBMITTED = "request_submitted",
    CP_REVIEW_NEEDED = "cp_review_needed",
    AUDIT_REVIEW_NEEDED = "audit_review_needed",
    APPROVAL_REQUESTED = "approval_requested",
    REQUEST_APPROVED = "request_approved",
    REQUEST_REJECTED = "request_rejected",
    REQUEST_CONVERTED = "request_converted",
    INVOICE_READY_FOR_VALIDATION = "invoice_ready_for_validation",
    WO_READY_FOR_INVOICE = "wo_ready_for_invoice"
}
export declare class Notification {
    id: string;
    tenantId: string;
    userId: string;
    event: NotificationEvent;
    channel: NotificationChannel;
    status: NotificationStatus;
    title: string;
    body: string;
    data: Record<string, any>;
    referenceType: string;
    referenceId: string;
    sentAt: Date;
    readAt: Date;
    errorMessage: string;
    retryCount: number;
    createdAt: Date;
}
