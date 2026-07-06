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
exports.Tenant = exports.TenantTier = void 0;
const typeorm_1 = require("typeorm");
var TenantTier;
(function (TenantTier) {
    TenantTier["STARTER"] = "starter";
    TenantTier["PROFESSIONAL"] = "professional";
    TenantTier["ENTERPRISE"] = "enterprise";
})(TenantTier || (exports.TenantTier = TenantTier = {}));
let Tenant = class Tenant {
};
exports.Tenant = Tenant;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], Tenant.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 200 }),
    __metadata("design:type", String)
], Tenant.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 50, unique: true }),
    __metadata("design:type", String)
], Tenant.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: TenantTier, default: TenantTier.STARTER }),
    __metadata("design:type", String)
], Tenant.prototype, "tier", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 3, default: 'NGN' }),
    __metadata("design:type", String)
], Tenant.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ length: 2, default: 'NG' }),
    __metadata("design:type", String)
], Tenant.prototype, "countryCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'tax_id', length: 50, nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "taxId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'firs_csid', length: 100, nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "firsCsid", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'firs_app_accredited', default: false }),
    __metadata("design:type", Boolean)
], Tenant.prototype, "firsAppAccredited", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'paystack_public_key', nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "paystackPublicKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'paystack_secret_key', nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "paystackSecretKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'flutterwave_public_key', nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "flutterwavePublicKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'flutterwave_secret_key', nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "flutterwaveSecretKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'mono_api_key', nullable: true }),
    __metadata("design:type", String)
], Tenant.prototype, "monoApiKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], Tenant.prototype, "settings", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_active', default: true }),
    __metadata("design:type", Boolean)
], Tenant.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at' }),
    __metadata("design:type", Date)
], Tenant.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at' }),
    __metadata("design:type", Date)
], Tenant.prototype, "updatedAt", void 0);
exports.Tenant = Tenant = __decorate([
    (0, typeorm_1.Entity)('tenants')
], Tenant);
//# sourceMappingURL=tenant.entity.js.map