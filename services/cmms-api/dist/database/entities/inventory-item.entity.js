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
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryItem = exports.InventoryCategory = void 0;
const typeorm_1 = require("typeorm");
var InventoryCategory;
(function (InventoryCategory) {
    InventoryCategory["CONSUMABLE"] = "consumable";
    InventoryCategory["SPARE_PART"] = "spare_part";
    InventoryCategory["TOOL"] = "tool";
    InventoryCategory["RAW_MATERIAL"] = "raw_material";
    InventoryCategory["STOCK"] = "stock";
})(InventoryCategory || (exports.InventoryCategory = InventoryCategory = {}));
let InventoryItem = class InventoryItem {
};
exports.InventoryItem = InventoryItem;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], InventoryItem.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], InventoryItem.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'item_code', length: 50 }),
    __metadata("design:type", String)
], InventoryItem.prototype, "itemCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], InventoryItem.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], InventoryItem.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: InventoryCategory, default: InventoryCategory.CONSUMABLE }),
    __metadata("design:type", String)
], InventoryItem.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], InventoryItem.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'unit', length: 20 }),
    __metadata("design:type", String)
], InventoryItem.prototype, "unit", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'unit_price', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "unitPrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'weighted_average_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "weightedAverageCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_purchase_price', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "lastPurchasePrice", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_stock', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "currentStock", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reserved_stock', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "reservedStock", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'available_stock', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "availableStock", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reorder_point', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "reorderPoint", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reorder_quantity', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "reorderQuantity", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_stock_level', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "maxStockLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'lead_time_days', type: 'int', default: 0 }),
    __metadata("design:type", Number)
], InventoryItem.prototype, "leadTimeDays", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_stockable', default: true }),
    __metadata("design:type", Boolean)
], InventoryItem.prototype, "isStockable", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expiry_tracking', default: false }),
    __metadata("design:type", Boolean)
], InventoryItem.prototype, "expiryTracking", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'batch_tracking', default: false }),
    __metadata("design:type", Boolean)
], InventoryItem.prototype, "batchTracking", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'preferred_supplier_id', nullable: true }),
    __metadata("design:type", String)
], InventoryItem.prototype, "preferredSupplierId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Array)
], InventoryItem.prototype, "alternateSuppliers", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], InventoryItem.prototype, "metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], InventoryItem.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], InventoryItem.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], InventoryItem.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], InventoryItem.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], InventoryItem.prototype, "updatedAt", void 0);
exports.InventoryItem = InventoryItem = __decorate([
    (0, typeorm_1.Entity)('inventory_items'),
    (0, typeorm_1.Index)(['tenantId', 'category']),
    (0, typeorm_1.Index)(['tenantId', 'siteId']),
    (0, typeorm_1.Index)(['tenantId', 'itemCode'], { unique: true })
], InventoryItem);
//# sourceMappingURL=inventory-item.entity.js.map