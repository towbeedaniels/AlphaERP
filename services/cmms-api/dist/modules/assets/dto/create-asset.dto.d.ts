import { AssetCategory } from '../../../database/entities/asset.entity';
export declare class CreateAssetDto {
    tenantId: string;
    assetCode?: string;
    name: string;
    description?: string;
    category: AssetCategory;
    siteId: string;
    clientId: string;
    parentAssetId?: string;
    manufacturer?: string;
    model?: string;
    serialNumber?: string;
    barcode?: string;
    location?: string;
    floor?: string;
    room?: string;
    installDate?: Date;
    warrantyExpiry?: Date;
    lifeExpectancyYears?: number;
    replacementCost?: number;
    purchaseCost?: number;
    vendorId?: string;
    createdBy: string;
}
