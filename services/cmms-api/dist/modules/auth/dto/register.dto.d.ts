import { UserRole } from '../../../database/entities/user.entity';
export declare class RegisterDto {
    tenantId: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    role?: UserRole;
    clientId?: string;
    siteIds?: string[];
    createdBy?: string;
}
