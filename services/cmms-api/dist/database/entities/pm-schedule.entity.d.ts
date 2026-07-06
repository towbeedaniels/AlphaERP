export declare enum PMFrequency {
    DAILY = "daily",
    WEEKLY = "weekly",
    BIWEEKLY = "biweekly",
    MONTHLY = "monthly",
    QUARTERLY = "quarterly",
    SEMI_ANNUAL = "semi_annual",
    ANNUAL = "annual",
    CUSTOM = "custom"
}
export declare enum PMTriggerType {
    CALENDAR = "calendar",
    METER = "meter",
    CONDITION = "condition"
}
export declare enum PMStatus {
    ACTIVE = "active",
    PAUSED = "paused",
    COMPLETED = "completed",
    CANCELLED = "cancelled"
}
export declare class PmSchedule {
    id: string;
    tenantId: string;
    title: string;
    description: string;
    assetId: string;
    siteId: string;
    clientId: string;
    triggerType: PMTriggerType;
    frequency: PMFrequency;
    customIntervalDays: number;
    meterThreshold: number;
    meterType: string;
    conditionCriteria: Record<string, any>;
    status: PMStatus;
    lastDoneDate: Date;
    lastMeterReading: number;
    nextDueDate: Date;
    nextDueMeter: number;
    estimatedDurationMinutes: number;
    assignedTeam: string;
    taskTemplateId: string;
    checklist: Record<string, any>;
    autoGenerateWo: boolean;
    generateWoDaysBefore: number;
    slaHours: number;
    totalWoGenerated: number;
    createdBy: string;
    updatedBy: string;
    createdAt: Date;
    updatedAt: Date;
}
