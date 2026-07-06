import { TenancyService } from './tenancy.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
export declare class TenancyController {
    private readonly service;
    constructor(service: TenancyService);
    create(dto: CreateTenantDto): Promise<import("./entities/tenant.entity").Tenant>;
    findAll(): Promise<import("./entities/tenant.entity").Tenant[]>;
    findOne(id: string): Promise<import("./entities/tenant.entity").Tenant>;
    update(id: string, dto: UpdateTenantDto): Promise<import("./entities/tenant.entity").Tenant>;
}
