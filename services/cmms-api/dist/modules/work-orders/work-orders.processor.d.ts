import { Job } from 'bull';
import { HttpService } from '@nestjs/axios';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { WorkOrder } from '../../database/entities/work-order.entity';
import { TimelineService } from '../timeline/timeline.service';
export declare class WorkOrdersProcessor {
    private readonly httpService;
    private readonly configService;
    private readonly jwtService;
    private readonly timelineService;
    private readonly woRepository;
    private readonly logger;
    constructor(httpService: HttpService, configService: ConfigService, jwtService: JwtService, timelineService: TimelineService, woRepository: Repository<WorkOrder>);
    handleGenerateInvoice(job: Job): Promise<{
        success: boolean;
        error: string;
        invoiceId: string;
        invoiceNumber?: undefined;
    } | {
        success: boolean;
        invoiceId: string;
        invoiceNumber: string;
        error?: undefined;
    } | {
        success: boolean;
        error: any;
        invoiceId?: undefined;
        invoiceNumber?: undefined;
    }>;
    handleCheckSla(job: Job): Promise<void>;
    handleNotifyAssignment(job: Job): Promise<void>;
}
