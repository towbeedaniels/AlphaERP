import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Asset, AssetStatus } from '../../database/entities/asset.entity';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';

@Injectable()
export class AssetsService {
  constructor(
    @InjectRepository(Asset)
    private assetRepository: Repository<Asset>,
  ) {}

  async create(dto: CreateAssetDto): Promise<Asset> {
    const asset = this.assetRepository.create({
      ...dto,
      assetCode: dto.assetCode || await this.generateAssetCode(dto.tenantId, dto.category),
      status: AssetStatus.ACTIVE,
    });
    return this.assetRepository.save(asset);
  }

  async findAll(tenantId: string, query: {
    status?: AssetStatus;
    category?: string;
    siteId?: string;
    clientId?: string;
    page?: number;
    limit?: number;
  }) {
    const qb = this.assetRepository.createQueryBuilder('a')
      .where('a.tenantId = :tenantId', { tenantId });

    if (query.status) qb.andWhere('a.status = :status', { status: query.status });
    if (query.category) qb.andWhere('a.category = :category', { category: query.category });
    if (query.siteId) qb.andWhere('a.siteId = :siteId', { siteId: query.siteId });
    if (query.clientId) qb.andWhere('a.clientId = :clientId', { clientId: query.clientId });

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    qb.orderBy('a.createdAt', 'DESC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string): Promise<Asset> {
    const asset = await this.assetRepository.findOne({ where: { id, tenantId } });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async update(tenantId: string, id: string, dto: UpdateAssetDto): Promise<Asset> {
    const asset = await this.findOne(tenantId, id);
    Object.assign(asset, { ...dto });
    return this.assetRepository.save(asset);
  }

  async getHierarchy(tenantId: string, parentId?: string) {
    const qb = this.assetRepository.createQueryBuilder('a')
      .where('a.tenantId = :tenantId', { tenantId });
    if (parentId) {
      qb.andWhere('a.parentAssetId = :parentId', { parentId });
    } else {
      qb.andWhere('a.parentAssetId IS NULL');
    }
    return qb.getMany();
  }

  private async generateAssetCode(tenantId: string, category: string): Promise<string> {
    const prefix = category.substring(0, 3).toUpperCase();
    const count = await this.assetRepository.count({ where: { tenantId } });
    return `${prefix}-${String(count + 1).padStart(5, '0')}`;
  }
}
