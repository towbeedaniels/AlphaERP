export declare enum AssetStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    UNDER_MAINTENANCE = "under_maintenance",
    DECOMMISSIONED = "decommissioned",
    ON_LOAN = "on_loan"
}
export declare enum AssetCategory {
    HVAC = "hvac",
    ELECTRICAL = "electrical",
    PLUMBING = "plumbing",
    FIRE_SAFETY = "fire_safety",
    SECURITY = "security",
    STRUCTURAL = "structural",
    IT_EQUIPMENT = "it_equipment",
    FURNITURE = "furniture",
    VEHICLE = "vehicle",
    GROUNDS = "grounds",
    OTHER = "other"
}
export declare class Asset {
    id: string;
    tenantId: string;
    assetCode: string;
    name: string;
    description: string;
    category: AssetCategory;
    status: AssetStatus;
    siteId: string;
    clientId: string;
    parentAssetId: string;
    manufacturer: string;
    model: string;
    serialNumber: string;
    barcode: string;
    location: string;
    floor: string;
    room: string;
    installDate: Date;
    warrantyExpiry: Date;
    lifeExpectancyYears: number;
    replacementCost: number;
    currentValue: number;
    purchaseDate: Date;
    purchaseCost: number;
    vendorId: string;
    meterType: string;
    meterUnit: string;
    meterValue: number;
    imageUrl: string;
    documents: Record<string, any>;
    custom_fields: Record<string, any>;
    isActive: boolean;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
