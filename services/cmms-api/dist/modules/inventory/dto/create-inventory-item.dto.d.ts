import { InventoryCategory } from '../../../database/entities/inventory-item.entity';
export declare class CreateInventoryItemDto {
    tenantId: string;
    itemCode?: string;
    name: string;
    description?: string;
    category: InventoryCategory;
    siteId: string;
    unit: string;
    unitPrice?: number;
    reorderPoint?: number;
    reorderQuantity?: number;
    maxStockLevel?: number;
    leadTimeDays?: number;
    isStockable?: boolean;
    expiryTracking?: boolean;
    batchTracking?: boolean;
    preferredSupplierId?: string;
    createdBy: string;
}
