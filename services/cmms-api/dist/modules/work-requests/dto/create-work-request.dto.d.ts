import { WorkRequestType, WorkRequestPriority } from '../../../database/entities/work-request.entity';
export declare class CreateWorkRequestDto {
    tenantId?: string;
    title: string;
    description: string;
    type?: WorkRequestType;
    priority?: WorkRequestPriority;
    siteId: string;
    clientId: string;
    contractId?: string;
    assetId?: string;
    cpReviewerId?: string;
    auditorId?: string;
    estimatedAmount: number;
    currency?: string;
    attachments?: string[];
    requesterName: string;
    requesterEmail?: string;
    requesterPhone?: string;
    createdBy: string;
}
export declare class UpdateWorkRequestDto {
    title?: string;
    description?: string;
    type?: WorkRequestType;
    priority?: WorkRequestPriority;
    assetId?: string;
    estimatedAmount?: number;
    cpReviewerId?: string;
    auditorId?: string;
    attachments?: string[];
    updatedBy?: string;
}
