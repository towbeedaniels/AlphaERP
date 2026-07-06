import { Repository } from 'typeorm';
import { WorkRequest, WorkRequestStatus, WorkRequestType } from '../../database/entities/work-request.entity';
import { CreateWorkRequestDto, UpdateWorkRequestDto } from './dto/create-work-request.dto';
import { ApprovalService } from '../approval/approval.service';
import { TimelineService } from '../timeline/timeline.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ApprovalRecord } from '../../database/entities/approval-record.entity';
import { WorkOrder } from '../../database/entities/work-order.entity';
export declare class WorkRequestsService {
    private wrRepo;
    private woRepo;
    private approvalService;
    private timelineService;
    private notificationsService;
    private readonly logger;
    constructor(wrRepo: Repository<WorkRequest>, woRepo: Repository<WorkOrder>, approvalService: ApprovalService, timelineService: TimelineService, notificationsService: NotificationsService);
    create(dto: CreateWorkRequestDto): Promise<WorkRequest>;
    findAll(tenantId: string, query: {
        status?: WorkRequestStatus;
        type?: WorkRequestType;
        requesterId?: string;
        siteId?: string;
        clientId?: string;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: WorkRequest[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<WorkRequest>;
    update(tenantId: string, id: string, dto: UpdateWorkRequestDto): Promise<WorkRequest>;
    submit(tenantId: string, id: string, actorId: string, actorName: string): Promise<WorkRequest>;
    cpReview(tenantId: string, id: string, actorId: string, actorName: string, accept: boolean, comment?: string): Promise<WorkRequest>;
    auditReview(tenantId: string, id: string, actorId: string, actorName: string, accept: boolean, comment?: string): Promise<WorkRequest>;
    approveDirectly(tenantId: string, id: string, actorId: string, actorName: string, comment: string): Promise<WorkRequest>;
    handleApprovalChainComplete(tenantId: string, id: string): Promise<WorkRequest>;
    handleApprovalChainRejected(tenantId: string, id: string, reason: string, rejectedById: string, rejectedByName: string): Promise<WorkRequest>;
    convertToWorkOrder(tenantId: string, id: string, actorId: string): Promise<{
        workRequest: WorkRequest;
        workOrder: WorkOrder;
    }>;
    getTimeline(tenantId: string, id: string): Promise<import("../../database/entities/document-timeline.entity").DocumentTimeline[]>;
    getApprovalChain(tenantId: string, id: string): Promise<ApprovalRecord[]>;
    listForReviewer(tenantId: string, role: string): Promise<WorkRequest[]>;
    listForApprover(tenantId: string, role: string): Promise<WorkRequest[]>;
    private generateWrNumber;
    private generateWoNumber;
    private mapWorkOrderType;
    private mapWorkOrderPriority;
    private diff;
}
