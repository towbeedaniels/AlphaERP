import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly service;
    constructor(service: AuthService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            tenantId: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("../../database/entities/user.entity").UserRole;
            clientId: string;
            siteIds: string[];
        };
    }>;
    login(dto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            tenantId: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("../../database/entities/user.entity").UserRole;
            clientId: string;
            siteIds: string[];
        };
    }>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            tenantId: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("../../database/entities/user.entity").UserRole;
            clientId: string;
            siteIds: string[];
        };
    }>;
    getProfile(userId: string): Promise<import("../../database/entities/user.entity").User | null>;
}
