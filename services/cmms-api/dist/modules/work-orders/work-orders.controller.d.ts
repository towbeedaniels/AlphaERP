import { WorkOrdersService } from './work-orders.service';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';
export declare class WorkOrdersController {
    private readonly service;
    constructor(service: WorkOrdersService);
    create(tenantId: string, dto: CreateWorkOrderDto): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    findAll(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/work-order.entity").WorkOrder[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    update(tenantId: string, id: string, dto: UpdateWorkOrderDto): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    assign(tenantId: string, id: string, assignedTo: string, assignedTeam?: string): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    startWork(tenantId: string, id: string, userId: string): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    complete(tenantId: string, id: string, dto: CompleteWorkOrderDto): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    approve(tenantId: string, id: string, approvedBy: string, actorName?: string): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    cancel(tenantId: string, id: string, reason: string, userId: string): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    validateVendor(tenantId: string, id: string, validatedBy: string, actorName?: string): Promise<import("../../database/entities/work-order.entity").WorkOrder>;
    generateInvoice(tenantId: string, id: string, actorId: string, actorName: string): Promise<{
        jobId: string;
        message: string;
    }>;
}
