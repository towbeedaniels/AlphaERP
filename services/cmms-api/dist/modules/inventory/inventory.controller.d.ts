import { InventoryService } from './inventory.service';
import { CreateInventoryItemDto } from './dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from './dto/update-inventory-item.dto';
export declare class InventoryController {
    private readonly service;
    constructor(service: InventoryService);
    create(tenantId: string, dto: CreateInventoryItemDto): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    findAll(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/inventory-item.entity").InventoryItem[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    update(tenantId: string, id: string, dto: UpdateInventoryItemDto): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    receiveStock(tenantId: string, id: string, quantity: number, unitCost: number, userId: string): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    issueStock(tenantId: string, id: string, quantity: number, userId: string): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    reserveStock(tenantId: string, id: string, quantity: number, userId: string): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    releaseReserved(tenantId: string, id: string, quantity: number, userId: string): Promise<import("../../database/entities/inventory-item.entity").InventoryItem>;
    checkReorder(tenantId: string): Promise<import("../../database/entities/inventory-item.entity").InventoryItem[]>;
}
