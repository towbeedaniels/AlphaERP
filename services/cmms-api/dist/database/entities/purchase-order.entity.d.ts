export declare enum PurchaseOrderStatus {
    DRAFT = "draft",
    PENDING_APPROVAL = "pending_approval",
    APPROVED = "approved",
    SENT = "sent",
    ACKNOWLEDGED = "acknowledged",
    PARTIALLY_RECEIVED = "partially_received",
    FULLY_RECEIVED = "fully_received",
    INVOICED = "invoiced",
    CLOSED = "closed",
    CANCELLED = "cancelled"
}
export declare class PurchaseOrder {
    id: string;
    tenantId: string;
    poNumber: string;
    requisitionId: string;
    supplierId: string;
    title: string;
    description: string;
    status: PurchaseOrderStatus;
    siteId: string;
    clientId: string;
    orderDate: Date;
    expectedDeliveryDate: Date;
    deliveryAddress: string;
    paymentTerms: string;
    shippingTerms: string;
    subtotal: number;
    taxAmount: number;
    shippingCost: number;
    discountAmount: number;
    totalAmount: number;
    currency: string;
    approvedBy: string;
    approvedAt: Date;
    lineItems: PurchaseOrderLine[];
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface PurchaseOrderLine {
    lineNumber: number;
    description: string;
    itemCode?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
    taxRate: number;
    taxAmount: number;
    receivedQuantity: number;
    balanceQuantity: number;
    inventoryItemId?: string;
    accountId?: string;
}
