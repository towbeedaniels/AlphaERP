import { Repository } from 'typeorm';
import { Queue } from 'bull';
import { PmSchedule, PMTriggerType, PMStatus } from '../../database/entities/pm-schedule.entity';
import { CreatePmScheduleDto } from './dto/create-pm-schedule.dto';
import { UpdatePmScheduleDto } from './dto/update-pm-schedule.dto';
export declare class PmSchedulingService {
    private pmRepository;
    private pmQueue;
    private readonly logger;
    constructor(pmRepository: Repository<PmSchedule>, pmQueue: Queue);
    create(dto: CreatePmScheduleDto): Promise<PmSchedule>;
    findAll(tenantId: string, query: {
        status?: PMStatus;
        assetId?: string;
        siteId?: string;
        triggerType?: PMTriggerType;
        page?: number;
        limit?: number;
    }): Promise<{
        data: PmSchedule[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<PmSchedule>;
    update(tenantId: string, id: string, dto: UpdatePmScheduleDto): Promise<PmSchedule>;
    generateWorkOrders(tenantId: string): Promise<number>;
    private calculateNextDueDate;
    private calculateCalendarNextDue;
}
