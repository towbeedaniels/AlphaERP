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
exports.Asset = exports.AssetCategory = exports.AssetStatus = void 0;
const typeorm_1 = require("typeorm");
var AssetStatus;
(function (AssetStatus) {
    AssetStatus["ACTIVE"] = "active";
    AssetStatus["INACTIVE"] = "inactive";
    AssetStatus["UNDER_MAINTENANCE"] = "under_maintenance";
    AssetStatus["DECOMMISSIONED"] = "decommissioned";
    AssetStatus["ON_LOAN"] = "on_loan";
})(AssetStatus || (exports.AssetStatus = AssetStatus = {}));
var AssetCategory;
(function (AssetCategory) {
    AssetCategory["HVAC"] = "hvac";
    AssetCategory["ELECTRICAL"] = "electrical";
    AssetCategory["PLUMBING"] = "plumbing";
    AssetCategory["FIRE_SAFETY"] = "fire_safety";
    AssetCategory["SECURITY"] = "security";
    AssetCategory["STRUCTURAL"] = "structural";
    AssetCategory["IT_EQUIPMENT"] = "it_equipment";
    AssetCategory["FURNITURE"] = "furniture";
    AssetCategory["VEHICLE"] = "vehicle";
    AssetCategory["GROUNDS"] = "grounds";
    AssetCategory["OTHER"] = "other";
})(AssetCategory || (exports.AssetCategory = AssetCategory = {}));
let Asset = class Asset {
};
exports.Asset = Asset;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Asset.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tenant_id' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], Asset.prototype, "tenantId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'asset_code', length: 50 }),
    __metadata("design:type", String)
], Asset.prototype, "assetCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Asset.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: AssetCategory }),
    __metadata("design:type", String)
], Asset.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: AssetStatus, default: AssetStatus.ACTIVE }),
    __metadata("design:type", String)
], Asset.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'site_id' }),
    __metadata("design:type", String)
], Asset.prototype, "siteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'client_id' }),
    __metadata("design:type", String)
], Asset.prototype, "clientId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'parent_asset_id', nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "parentAssetId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'manufacturer', length: 100, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "manufacturer", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'model', length: 100, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "model", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'serial_number', length: 100, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "serialNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'barcode', length: 100, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "barcode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'location', length: 200, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'floor', length: 50, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "floor", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'room', length: 50, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "room", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'install_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Asset.prototype, "installDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'warranty_expiry', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Asset.prototype, "warrantyExpiry", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'life_expectancy_years', type: 'int', nullable: true }),
    __metadata("design:type", Number)
], Asset.prototype, "lifeExpectancyYears", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'replacement_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Asset.prototype, "replacementCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_value', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Asset.prototype, "currentValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_date', type: 'date', nullable: true }),
    __metadata("design:type", Date)
], Asset.prototype, "purchaseDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'purchase_cost', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Asset.prototype, "purchaseCost", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'vendor_id', nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "vendorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meter_type', length: 50, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "meterType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meter_unit', length: 20, nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "meterUnit", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meter_value', type: 'decimal', precision: 20, scale: 2, default: 0 }),
    __metadata("design:type", Number)
], Asset.prototype, "meterValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Asset.prototype, "documents", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Asset.prototype, "custom_fields", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], Asset.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by' }),
    __metadata("design:type", String)
], Asset.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], Asset.prototype, "updatedBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Asset.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Asset.prototype, "updatedAt", void 0);
exports.Asset = Asset = __decorate([
    (0, typeorm_1.Entity)('assets'),
    (0, typeorm_1.Index)(['tenantId', 'status']),
    (0, typeorm_1.Index)(['tenantId', 'siteId']),
    (0, typeorm_1.Index)(['tenantId', 'category']),
    (0, typeorm_1.Index)(['tenantId', 'assetCode'], { unique: true })
], Asset);
//# sourceMappingURL=asset.entity.js.map