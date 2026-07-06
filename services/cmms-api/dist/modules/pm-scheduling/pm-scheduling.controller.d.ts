import { PmSchedulingService } from './pm-scheduling.service';
import { CreatePmScheduleDto } from './dto/create-pm-schedule.dto';
import { UpdatePmScheduleDto } from './dto/update-pm-schedule.dto';
export declare class PmSchedulingController {
    private readonly service;
    constructor(service: PmSchedulingService);
    create(tenantId: string, dto: CreatePmScheduleDto): Promise<import("../../database/entities/pm-schedule.entity").PmSchedule>;
    findAll(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/pm-schedule.entity").PmSchedule[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOne(tenantId: string, id: string): Promise<import("../../database/entities/pm-schedule.entity").PmSchedule>;
    update(tenantId: string, id: string, dto: UpdatePmScheduleDto): Promise<import("../../database/entities/pm-schedule.entity").PmSchedule>;
    generate(tenantId: string): Promise<number>;
}
