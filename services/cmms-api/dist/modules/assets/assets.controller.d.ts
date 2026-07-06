import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
export declare class AssetsController {
    private readonly service;
    constructor(service: AssetsService);
    create(tenantId: string, dto: CreateAssetDto): Promise<import("../../database/entities/asset.entity").Asset>;
    findAll(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/asset.entity").Asset[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<import("../../database/entities/asset.entity").Asset>;
    update(tenantId: string, id: string, dto: UpdateAssetDto): Promise<import("../../database/entities/asset.entity").Asset>;
    getHierarchy(tenantId: string, id: string): Promise<import("../../database/entities/asset.entity").Asset[]>;
}
