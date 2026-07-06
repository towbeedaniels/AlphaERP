import { TenantTier } from '../entities/tenant.entity';
export declare class CreateTenantDto {
    name: string;
    slug: string;
    tier?: TenantTier;
    currency?: string;
    countryCode?: string;
    taxId?: string;
    settings?: Record<string, any>;
}
