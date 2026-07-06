import { WorkOrderType, WorkOrderPriority } from '../../../database/entities/work-order.entity';
export declare class CreateWorkOrderDto {
    tenantId: string;
    title: string;
    description?: string;
    type?: WorkOrderType;
    priority?: WorkOrderPriority;
    assetId?: string;
    siteId: string;
    clientId: string;
    contractId?: string;
    reportedBy?: string;
    assignedTo?: string;
    scheduledStart?: Date;
    scheduledEnd?: Date;
    pmScheduleId?: string;
    createdBy: string;
}
