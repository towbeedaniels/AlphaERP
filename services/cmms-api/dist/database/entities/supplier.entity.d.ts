export declare enum SupplierStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    BLACKLISTED = "blacklisted"
}
export declare class Supplier {
    id: string;
    tenantId: string;
    supplierCode: string;
    name: string;
    tradingName: string;
    tin: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    status: SupplierStatus;
    paymentTerms: string;
    creditLimit: number;
    leadTimeDays: number;
    categories: string[];
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    bankCode: string;
    metadata: Record<string, any>;
    isActive: boolean;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
