export declare class CompleteWorkOrderDto {
    resolutionNotes?: string;
    actualLaborHours?: number;
    laborCost?: number;
    partsCost?: number;
    subconCost?: number;
    otherCost?: number;
    checklist?: Record<string, any>;
    signature?: Record<string, any>;
    photos?: string[];
    causeCategory?: string;
    failureCode?: string;
    downtimeMinutes?: number;
    completedBy?: string;
}
