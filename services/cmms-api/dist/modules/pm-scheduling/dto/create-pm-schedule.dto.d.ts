import { PMFrequency, PMTriggerType } from '../../../database/entities/pm-schedule.entity';
export declare class CreatePmScheduleDto {
    tenantId: string;
    title: string;
    description?: string;
    assetId: string;
    siteId: string;
    clientId: string;
    triggerType: PMTriggerType;
    frequency?: PMFrequency;
    customIntervalDays?: number;
    meterThreshold?: number;
    meterType?: string;
    conditionCriteria?: Record<string, any>;
    estimatedDurationMinutes?: number;
    assignedTeam?: string;
    checklist?: Record<string, any>;
    autoGenerateWo?: boolean;
    generateWoDaysBefore?: number;
    slaHours?: number;
    createdBy: string;
}
