import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { User } from '../../../database/entities/user.entity';
interface JwtPayload {
    sub: string;
    tenantId: string;
    email: string;
    role: string;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private userRepo;
    constructor(config: ConfigService, userRepo: Repository<User>);
    validate(payload: JwtPayload): Promise<{
        id: string;
        tenantId: string;
        email: string;
        role: import("../../../database/entities/user.entity").UserRole;
        firstName: string;
        lastName: string;
        clientId: string;
        siteIds: string[];
    }>;
}
export {};
