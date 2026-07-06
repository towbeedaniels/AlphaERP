import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { User, UserRole } from '../../database/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private userRepo;
    private jwtService;
    constructor(userRepo: Repository<User>, jwtService: JwtService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            tenantId: string;
            email: string;
            firstName: string;
            lastName: string;
            role: UserRole;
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
            role: UserRole;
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
            role: UserRole;
            clientId: string;
            siteIds: string[];
        };
    }>;
    getProfile(userId: string): Promise<User | null>;
    private generateTokens;
}
