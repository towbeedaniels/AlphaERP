import { Repository } from 'typeorm';
import { Asset, AssetStatus } from '../../database/entities/asset.entity';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
export declare class AssetsService {
    private assetRepository;
    constructor(assetRepository: Repository<Asset>);
    create(dto: CreateAssetDto): Promise<Asset>;
    findAll(tenantId: string, query: {
        status?: AssetStatus;
        category?: string;
        siteId?: string;
        clientId?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Asset[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<Asset>;
    update(tenantId: string, id: string, dto: UpdateAssetDto): Promise<Asset>;
    getHierarchy(tenantId: string, parentId?: string): Promise<Asset[]>;
    private generateAssetCode;
}
