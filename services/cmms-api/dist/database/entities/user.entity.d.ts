export declare enum UserRole {
    SUPER_ADMIN = "super_admin",
    ADMIN = "admin",
    MANAGER = "manager",
    SUPERVISOR = "supervisor",
    TECHNICIAN = "technician",
    CLIENT_ADMIN = "client_admin",
    CLIENT_VIEWER = "client_viewer",
    REQUESTER = "requester",
    AUDITOR = "auditor",
    HOD = "hod",
    MD = "md",
    FINANCE = "finance",
    PROCUREMENT = "procurement"
}
export declare class User {
    id: string;
    tenantId: string;
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    clientId: string;
    siteIds: string[];
    isActive: boolean;
    refreshToken: string;
    lastLogin: Date;
    avatar: string;
    createdBy: string;
    createdAt: Date;
    updatedAt: Date;
}
