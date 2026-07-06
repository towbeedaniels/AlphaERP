"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const inventory_item_entity_1 = require("../../database/entities/inventory-item.entity");
let InventoryService = class InventoryService {
    constructor(itemRepository) {
        this.itemRepository = itemRepository;
    }
    async create(dto) {
        const item = this.itemRepository.create({
            ...dto,
            itemCode: dto.itemCode || await this.generateItemCode(dto.tenantId, dto.category),
            currentStock: 0,
            reservedStock: 0,
            availableStock: 0,
        });
        return this.itemRepository.save(item);
    }
    async findAll(tenantId, query) {
        const qb = this.itemRepository.createQueryBuilder('i')
            .where('i.tenantId = :tenantId', { tenantId });
        if (query.category)
            qb.andWhere('i.category = :category', { category: query.category });
        if (query.siteId)
            qb.andWhere('i.siteId = :siteId', { siteId: query.siteId });
        if (query.isActive !== undefined)
            qb.andWhere('i.isActive = :isActive', { isActive: query.isActive });
        if (query.lowStock)
            qb.andWhere('i.currentStock <= i.reorderPoint');
        if (query.search) {
            qb.andWhere('(i.name ILIKE :search OR i.itemCode ILIKE :search OR i.description ILIKE :search)', { search: `%${query.search}%` });
        }
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        qb.orderBy('i.name', 'ASC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOne(tenantId, id) {
        const item = await this.itemRepository.findOne({ where: { id, tenantId } });
        if (!item)
            throw new common_1.NotFoundException('Inventory item not found');
        return item;
    }
    async update(tenantId, id, dto) {
        const item = await this.findOne(tenantId, id);
        Object.assign(item, { ...dto });
        return this.itemRepository.save(item);
    }
    async receiveStock(tenantId, id, quantity, unitCost, userId) {
        const item = await this.findOne(tenantId, id);
        if (quantity <= 0)
            throw new common_1.BadRequestException('Quantity must be positive');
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
    async issueStock(tenantId, id, quantity, userId) {
        const item = await this.findOne(tenantId, id);
        if (quantity <= 0)
            throw new common_1.BadRequestException('Quantity must be positive');
        if (item.availableStock < quantity) {
            throw new common_1.BadRequestException(`Insufficient stock. Available: ${item.availableStock}, Requested: ${quantity}`);
        }
        item.currentStock -= quantity;
        item.availableStock -= quantity;
        item.updatedBy = userId;
        return this.itemRepository.save(item);
    }
    async reserveStock(tenantId, id, quantity, userId) {
        const item = await this.findOne(tenantId, id);
        if (item.availableStock < quantity) {
            throw new common_1.BadRequestException(`Insufficient available stock. Available: ${item.availableStock}`);
        }
        item.reservedStock += quantity;
        item.availableStock -= quantity;
        item.updatedBy = userId;
        return this.itemRepository.save(item);
    }
    async releaseReservedStock(tenantId, id, quantity, userId) {
        const item = await this.findOne(tenantId, id);
        if (item.reservedStock < quantity) {
            throw new common_1.BadRequestException(`Cannot release more than reserved. Reserved: ${item.reservedStock}`);
        }
        item.reservedStock -= quantity;
        item.availableStock += quantity;
        item.updatedBy = userId;
        return this.itemRepository.save(item);
    }
    async getLowStockItems(tenantId) {
        return this.itemRepository.find({
            where: { tenantId, isActive: true },
        }).then(items => items.filter(i => i.currentStock <= i.reorderPoint));
    }
    async checkAutoReorder(tenantId) {
        const lowItems = await this.getLowStockItems(tenantId);
        return lowItems.filter(i => i.reorderQuantity > 0);
    }
    async generateItemCode(tenantId, category) {
        const prefix = category === 'spare_part' ? 'SP' :
            category === 'consumable' ? 'CN' :
                category === 'tool' ? 'TL' : 'IN';
        const count = await this.itemRepository.count({ where: { tenantId } });
        return `${prefix}-${String(count + 1).padStart(5, '0')}`;
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(inventory_item_entity_1.InventoryItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map