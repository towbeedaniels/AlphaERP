export declare enum ContractType {
    FIXED_PRICE = "fixed_price",
    LUMP_SUM = "lump_sum",
    TIME_MATERIALS = "time_materials",
    PER_VISIT = "per_visit",
    MANAGED_SERVICE = "managed_service"
}
export declare enum ContractStatus {
    DRAFT = "draft",
    PENDING_APPROVAL = "pending_approval",
    ACTIVE = "active",
    SUSPENDED = "suspended",
    EXPIRED = "expired",
    TERMINATED = "terminated"
}
export declare enum SLAViolationAction {
    CREDIT = "credit",
    PENALTY = "penalty",
    ESCALATION = "escalation",
    TERMINATION = "termination"
}
export declare class Contract {
    id: string;
    tenantId: string;
    contractNumber: string;
    name: string;
    description: string;
    contractType: ContractType;
    status: ContractStatus;
    clientId: string;
    siteIds: string[];
    assetIds: string[];
    startDate: Date;
    endDate: Date;
    renewalType: 'auto' | 'manual' | 'none';
    noticePeriodDays: number;
    billingFrequency: 'weekly' | 'monthly' | 'quarterly' | 'semi_annual' | 'annual';
    contractValue: number;
    currency: string;
    rateCard: RateCardEntry[];
    slaRules: SLARule[];
    milestones: Milestone[];
    penaltyRules: PenaltyRule[];
    invoiceTrigger: 'milestone' | 'monthly' | 'quarterly' | 'completion';
    dayOfMonth: number;
    approvedBy: string;
    approvedAt: Date;
    terminationReason: string;
    slaCreditsIssued: number;
    slaPenaltiesIncurred: number;
    metadata: Record<string, any>;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface RateCardEntry {
    itemCode: string;
    description: string;
    unit: string;
    unitPrice: number;
    category: 'labor' | 'parts' | 'travel' | 'other';
    frequency?: 'hourly' | 'daily' | 'per_visit' | 'monthly' | 'fixed';
}
export interface SLARule {
    priority: 'low' | 'medium' | 'high' | 'critical' | 'emergency';
    responseTimeMinutes: number;
    resolutionTimeMinutes: number;
    uptimePercent?: number;
    availabilityWindow?: 'business_hours' | '24x7';
    businessHoursStart?: string;
    businessHoursEnd?: string;
    escalationAfterMinutes?: number;
    escalationContact?: string;
}
export interface Milestone {
    name: string;
    description: string;
    dueDate: Date;
    completionDate?: Date;
    value: number;
    status: 'pending' | 'completed' | 'overdue' | 'cancelled';
    invoiceTrigger: boolean;
}
export interface PenaltyRule {
    condition: 'sla_breach' | 'uptime_below' | 'milestone_miss' | 'completion_delay';
    threshold: number;
    penaltyType: 'credit_percent' | 'credit_fixed' | 'penalty_fixed' | 'escalation';
    penaltyValue: number;
    maxApplications: number;
    description: string;
}
