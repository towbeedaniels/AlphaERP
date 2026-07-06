export declare enum GoodsReceiptStatus {
    DRAFT = "draft",
    COMPLETED = "completed",
    REJECTED = "rejected"
}
export declare class GoodsReceipt {
    id: string;
    tenantId: string;
    grnNumber: string;
    purchaseOrderId: string;
    supplierId: string;
    siteId: string;
    receivedDate: Date;
    status: GoodsReceiptStatus;
    receiptNote: string;
    deliveryNoteRef: string;
    receivedBy: string;
    inspectedBy: string;
    inspectionNotes: string;
    inspectionPassed: boolean;
    items: GoodsReceiptItem[];
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface GoodsReceiptItem {
    lineNumber: number;
    purchaseOrderLineNumber: number;
    description: string;
    itemCode?: string;
    quantityOrdered: number;
    quantityReceived: number;
    quantityAccepted: number;
    quantityRejected: number;
    rejectionReason?: string;
    unit: string;
    inventoryItemId?: string;
    batchNumber?: string;
    expiryDate?: Date;
}
