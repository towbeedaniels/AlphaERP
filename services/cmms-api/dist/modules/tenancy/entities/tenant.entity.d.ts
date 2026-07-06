export declare enum TenantTier {
    STARTER = "starter",
    PROFESSIONAL = "professional",
    ENTERPRISE = "enterprise"
}
export declare class Tenant {
    id: string;
    name: string;
    slug: string;
    tier: TenantTier;
    currency: string;
    countryCode: string;
    taxId: string;
    firsCsid: string;
    firsAppAccredited: boolean;
    paystackPublicKey: string;
    paystackSecretKey: string;
    flutterwavePublicKey: string;
    flutterwaveSecretKey: string;
    monoApiKey: string;
    settings: Record<string, any>;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
