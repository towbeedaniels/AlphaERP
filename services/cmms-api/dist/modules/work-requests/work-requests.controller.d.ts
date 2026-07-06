import { WorkRequestsService } from './work-requests.service';
import { CreateWorkRequestDto, UpdateWorkRequestDto } from './dto/create-work-request.dto';
export declare class WorkRequestsController {
    private readonly service;
    constructor(service: WorkRequestsService);
    create(tenantId: string, dto: CreateWorkRequestDto): Promise<import("../../database/entities/work-request.entity").WorkRequest>;
    findAll(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/work-request.entity").WorkRequest[];
        total: number;
        page: number;
        limit: number;
    }>;
    reviewerQueue(tenantId: string, role: string): Promise<import("../../database/entities/work-request.entity").WorkRequest[]>;
    approverQueue(tenantId: string, role: string): Promise<import("../../database/entities/work-request.entity").WorkRequest[]>;
    findOne(tenantId: string, id: string): Promise<import("../../database/entities/work-request.entity").WorkRequest>;
    update(tenantId: string, id: string, dto: UpdateWorkRequestDto): Promise<import("../../database/entities/work-request.entity").WorkRequest>;
    submit(tenantId: string, id: string, body: {
        actorId: string;
        actorName: string;
    }): Promise<import("../../database/entities/work-request.entity").WorkRequest>;
    cpReview(tenantId: string, id: string, body: {
        actorId: string;
        actorName: string;
        accept: boolean;
        comment?: string;
    }): Promise<import("../../database/entities/work-request.entity").WorkRequest>;
    auditReview(tenantId: string, id: string, body: {
        actorId: string;
        actorName: string;
        accept: boolean;
        comment?: string;
    }): Promise<import("../../database/entities/work-request.entity").WorkRequest>;
    convert(tenantId: string, id: string, body: {
        actorId: string;
    }): Promise<{
        workRequest: import("../../database/entities/work-request.entity").WorkRequest;
        workOrder: import("../../database/entities/work-order.entity").WorkOrder;
    }>;
    timeline(tenantId: string, id: string): Promise<import("../../database/entities/document-timeline.entity").DocumentTimeline[]>;
    approvalChain(tenantId: string, id: string): Promise<import("../../database/entities/approval-record.entity").ApprovalRecord[]>;
}
