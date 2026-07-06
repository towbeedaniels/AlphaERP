import { Repository } from 'typeorm';
import { InventoryItem } from '../../database/entities/inventory-item.entity';
import { CreateInventoryItemDto } from './dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from './dto/update-inventory-item.dto';
export declare class InventoryService {
    private itemRepository;
    constructor(itemRepository: Repository<InventoryItem>);
    create(dto: CreateInventoryItemDto): Promise<InventoryItem>;
    findAll(tenantId: string, query: {
        category?: string;
        siteId?: string;
        isActive?: boolean;
        lowStock?: boolean;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: InventoryItem[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<InventoryItem>;
    update(tenantId: string, id: string, dto: UpdateInventoryItemDto): Promise<InventoryItem>;
    receiveStock(tenantId: string, id: string, quantity: number, unitCost: number, userId: string): Promise<InventoryItem>;
    issueStock(tenantId: string, id: string, quantity: number, userId: string): Promise<InventoryItem>;
    reserveStock(tenantId: string, id: string, quantity: number, userId: string): Promise<InventoryItem>;
    releaseReservedStock(tenantId: string, id: string, quantity: number, userId: string): Promise<InventoryItem>;
    getLowStockItems(tenantId: string): Promise<InventoryItem[]>;
    checkAutoReorder(tenantId: string): Promise<InventoryItem[]>;
    private generateItemCode;
}
