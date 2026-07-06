import { Repository } from 'typeorm';
import { Queue } from 'bull';
import { WorkOrder, WorkOrderStatus } from '../../database/entities/work-order.entity';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';
import { NotificationsService } from '../notifications/notifications.service';
import { TimelineService } from '../timeline/timeline.service';
export declare class WorkOrdersService {
    private woRepository;
    private woQueue;
    private notificationsService;
    private timelineService;
    constructor(woRepository: Repository<WorkOrder>, woQueue: Queue, notificationsService: NotificationsService, timelineService: TimelineService);
    create(dto: CreateWorkOrderDto): Promise<WorkOrder>;
    findAll(tenantId: string, query: {
        status?: WorkOrderStatus;
        siteId?: string;
        clientId?: string;
        assetId?: string;
        assignedTo?: string;
        type?: string;
        priority?: string;
        fromDate?: Date;
        toDate?: Date;
        isInvoiced?: boolean;
        isVendorValidated?: boolean;
        page?: number;
        limit?: number;
    }): Promise<{
        data: WorkOrder[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<WorkOrder>;
    update(tenantId: string, id: string, dto: UpdateWorkOrderDto): Promise<WorkOrder>;
    assign(tenantId: string, id: string, assignedTo: string, assignedTeam?: string): Promise<WorkOrder>;
    startWork(tenantId: string, id: string, userId: string): Promise<WorkOrder>;
    complete(tenantId: string, id: string, dto: CompleteWorkOrderDto): Promise<WorkOrder>;
    approve(tenantId: string, id: string, approvedBy: string, actorName?: string): Promise<WorkOrder>;
    cancel(tenantId: string, id: string, reason: string, userId: string): Promise<WorkOrder>;
    markVendorValidated(tenantId: string, id: string, validatedBy: string, actorName?: string): Promise<WorkOrder>;
    generateInvoice(tenantId: string, id: string, actorId: string, actorName: string): Promise<{
        jobId: string;
        message: string;
    }>;
    private generateWoNumber;
}
