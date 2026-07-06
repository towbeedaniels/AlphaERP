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
exports.AssetsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const asset_entity_1 = require("../../database/entities/asset.entity");
let AssetsService = class AssetsService {
    constructor(assetRepository) {
        this.assetRepository = assetRepository;
    }
    async create(dto) {
        const asset = this.assetRepository.create({
            ...dto,
            assetCode: dto.assetCode || await this.generateAssetCode(dto.tenantId, dto.category),
            status: asset_entity_1.AssetStatus.ACTIVE,
        });
        return this.assetRepository.save(asset);
    }
    async findAll(tenantId, query) {
        const qb = this.assetRepository.createQueryBuilder('a')
            .where('a.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('a.status = :status', { status: query.status });
        if (query.category)
            qb.andWhere('a.category = :category', { category: query.category });
        if (query.siteId)
            qb.andWhere('a.siteId = :siteId', { siteId: query.siteId });
        if (query.clientId)
            qb.andWhere('a.clientId = :clientId', { clientId: query.clientId });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        const skip = (page - 1) * limit;
        qb.orderBy('a.createdAt', 'DESC').skip(skip).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOne(tenantId, id) {
        const asset = await this.assetRepository.findOne({ where: { id, tenantId } });
        if (!asset)
            throw new common_1.NotFoundException('Asset not found');
        return asset;
    }
    async update(tenantId, id, dto) {
        const asset = await this.findOne(tenantId, id);
        Object.assign(asset, { ...dto });
        return this.assetRepository.save(asset);
    }
    async getHierarchy(tenantId, parentId) {
        const qb = this.assetRepository.createQueryBuilder('a')
            .where('a.tenantId = :tenantId', { tenantId });
        if (parentId) {
            qb.andWhere('a.parentAssetId = :parentId', { parentId });
        }
        else {
            qb.andWhere('a.parentAssetId IS NULL');
        }
        return qb.getMany();
    }
    async generateAssetCode(tenantId, category) {
        const prefix = category.substring(0, 3).toUpperCase();
        const count = await this.assetRepository.count({ where: { tenantId } });
        return `${prefix}-${String(count + 1).padStart(5, '0')}`;
    }
};
exports.AssetsService = AssetsService;
exports.AssetsService = AssetsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(asset_entity_1.Asset)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], AssetsService);
//# sourceMappingURL=assets.service.js.map