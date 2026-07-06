export declare enum InventoryCategory {
    CONSUMABLE = "consumable",
    SPARE_PART = "spare_part",
    TOOL = "tool",
    RAW_MATERIAL = "raw_material",
    STOCK = "stock"
}
export declare class InventoryItem {
    id: string;
    tenantId: string;
    itemCode: string;
    name: string;
    description: string;
    category: InventoryCategory;
    siteId: string;
    unit: string;
    unitPrice: number;
    weightedAverageCost: number;
    lastPurchasePrice: number;
    currentStock: number;
    reservedStock: number;
    availableStock: number;
    reorderPoint: number;
    reorderQuantity: number;
    maxStockLevel: number;
    leadTimeDays: number;
    isStockable: boolean;
    expiryTracking: boolean;
    batchTracking: boolean;
    preferredSupplierId: string;
    alternateSuppliers: string[];
    metadata: Record<string, any>;
    isActive: boolean;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
