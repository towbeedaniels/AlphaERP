import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InventoryItem } from '../../database/entities/inventory-item.entity';
import { CreateInventoryItemDto } from './dto/create-inventory-item.dto';
import { UpdateInventoryItemDto } from './dto/update-inventory-item.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(InventoryItem)
    private itemRepository: Repository<InventoryItem>,
  ) {}

  async create(dto: CreateInventoryItemDto): Promise<InventoryItem> {
    const item = this.itemRepository.create({
      ...dto,
      itemCode: dto.itemCode || await this.generateItemCode(dto.tenantId, dto.category),
      currentStock: 0,
      reservedStock: 0,
      availableStock: 0,
    });
    return this.itemRepository.save(item);
  }

  async findAll(tenantId: string, query: {
    category?: string;
    siteId?: string;
    isActive?: boolean;
    lowStock?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const qb = this.itemRepository.createQueryBuilder('i')
      .where('i.tenantId = :tenantId', { tenantId });

    if (query.category) qb.andWhere('i.category = :category', { category: query.category });
    if (query.siteId) qb.andWhere('i.siteId = :siteId', { siteId: query.siteId });
    if (query.isActive !== undefined) qb.andWhere('i.isActive = :isActive', { isActive: query.isActive });
    if (query.lowStock) qb.andWhere('i.currentStock <= i.reorderPoint');
    if (query.search) {
      qb.andWhere('(i.name ILIKE :search OR i.itemCode ILIKE :search OR i.description ILIKE :search)',
        { search: `%${query.search}%` });
    }

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('i.name', 'ASC').skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string): Promise<InventoryItem> {
    const item = await this.itemRepository.findOne({ where: { id, tenantId } });
    if (!item) throw new NotFoundException('Inventory item not found');
    return item;
  }

  async update(tenantId: string, id: string, dto: UpdateInventoryItemDto): Promise<InventoryItem> {
    const item = await this.findOne(tenantId, id);
    Object.assign(item, { ...dto });
    return this.itemRepository.save(item);
  }

  async receiveStock(tenantId: string, id: string, quantity: number, unitCost: number, userId: string) {
    const item = await this.findOne(tenantId, id);
    if (quantity <= 0) throw new BadRequestException('Quantity must be positive');

    const totalCostBefore = item.weightedAverageCost * item.currentStock;
    const totalCostNew = quantity * unitCost;
    const totalQuantity = item.currentStock + quantity;

    item.weightedAverageCost = totalQuantity > 0
      ? Math.round(((totalCostBefore + totalCostNew) / totalQuantity) * 100) / 100
      : 0;
    item.lastPurchasePrice = unitCost;
    item.currentStock += quantity;
    item.availableStock += quantity;
    item.updatedBy = userId;

    return this.itemRepository.save(item);
  }

  async issueStock(tenantId: string, id: string, quantity: number, userId: string) {
    const item = await this.findOne(tenantId, id);
    if (quantity <= 0) throw new BadRequestException('Quantity must be positive');
    if (item.availableStock < quantity) {
      throw new BadRequestException(`Insufficient stock. Available: ${item.availableStock}, Requested: ${quantity}`);
    }

    item.currentStock -= quantity;
    item.availableStock -= quantity;
    item.updatedBy = userId;

    return this.itemRepository.save(item);
  }

  async reserveStock(tenantId: string, id: string, quantity: number, userId: string) {
    const item = await this.findOne(tenantId, id);
    if (item.availableStock < quantity) {
      throw new BadRequestException(`Insufficient available stock. Available: ${item.availableStock}`);
    }

    item.reservedStock += quantity;
    item.availableStock -= quantity;
    item.updatedBy = userId;

    return this.itemRepository.save(item);
  }

  async releaseReservedStock(tenantId: string, id: string, quantity: number, userId: string) {
    const item = await this.findOne(tenantId, id);
    if (item.reservedStock < quantity) {
      throw new BadRequestException(`Cannot release more than reserved. Reserved: ${item.reservedStock}`);
    }

    item.reservedStock -= quantity;
    item.availableStock += quantity;
    item.updatedBy = userId;

    return this.itemRepository.save(item);
  }

  async getLowStockItems(tenantId: string): Promise<InventoryItem[]> {
    return this.itemRepository.find({
      where: { tenantId, isActive: true },
    }).then(items => items.filter(i => i.currentStock <= i.reorderPoint));
  }

  async checkAutoReorder(tenantId: string): Promise<InventoryItem[]> {
    const lowItems = await this.getLowStockItems(tenantId);
    return lowItems.filter(i => i.reorderQuantity > 0);
  }

  private async generateItemCode(tenantId: string, category: string): Promise<string> {
    const prefix = category === 'spare_part' ? 'SP' :
      category === 'consumable' ? 'CN' :
      category === 'tool' ? 'TL' : 'IN';
    const count = await this.itemRepository.count({ where: { tenantId } });
    return `${prefix}-${String(count + 1).padStart(5, '0')}`;
  }
}
