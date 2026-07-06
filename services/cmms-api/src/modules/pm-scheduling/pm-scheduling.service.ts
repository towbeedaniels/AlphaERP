import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PmSchedule, PMFrequency, PMTriggerType, PMStatus } from '../../database/entities/pm-schedule.entity';
import { CreatePmScheduleDto } from './dto/create-pm-schedule.dto';
import { UpdatePmScheduleDto } from './dto/update-pm-schedule.dto';

@Injectable()
export class PmSchedulingService {
  private readonly logger = new Logger(PmSchedulingService.name);

  constructor(
    @InjectRepository(PmSchedule)
    private pmRepository: Repository<PmSchedule>,
    @InjectQueue('pm-scheduler')
    private pmQueue: Queue,
  ) {}

  async create(dto: CreatePmScheduleDto): Promise<PmSchedule> {
    const schedule = this.pmRepository.create({
      ...dto,
      nextDueDate: this.calculateNextDueDate(dto.triggerType, dto.frequency, dto.customIntervalDays),
      status: PMStatus.ACTIVE,
    });
    const saved = await this.pmRepository.save(schedule);

    await this.pmQueue.add('check-due', { scheduleId: saved.id }, {
      delay: 1000 * 60 * 60, // check hourly
      repeat: { every: 1000 * 60 * 60 },
    });

    return saved;
  }

  async findAll(tenantId: string, query: {
    status?: PMStatus;
    assetId?: string;
    siteId?: string;
    triggerType?: PMTriggerType;
    page?: number;
    limit?: number;
  }) {
    const qb = this.pmRepository.createQueryBuilder('pm')
      .where('pm.tenantId = :tenantId', { tenantId });

    if (query.status) qb.andWhere('pm.status = :status', { status: query.status });
    if (query.assetId) qb.andWhere('pm.assetId = :assetId', { assetId: query.assetId });
    if (query.siteId) qb.andWhere('pm.siteId = :siteId', { siteId: query.siteId });
    if (query.triggerType) qb.andWhere('pm.triggerType = :triggerType', { triggerType: query.triggerType });

    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    const skip = (page - 1) * limit;

    qb.orderBy('pm.nextDueDate', 'ASC').skip(skip).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOne(tenantId: string, id: string): Promise<PmSchedule> {
    const pm = await this.pmRepository.findOne({ where: { id, tenantId } });
    if (!pm) throw new NotFoundException('PM schedule not found');
    return pm;
  }

  async update(tenantId: string, id: string, dto: UpdatePmScheduleDto): Promise<PmSchedule> {
    const pm = await this.findOne(tenantId, id);
    Object.assign(pm, { ...dto });

    if (dto.frequency || dto.customIntervalDays) {
      pm.nextDueDate = this.calculateNextDueDate(
        dto.triggerType || pm.triggerType,
        dto.frequency || pm.frequency,
        dto.customIntervalDays || pm.customIntervalDays,
      );
    }

    return this.pmRepository.save(pm);
  }

  async generateWorkOrders(tenantId: string): Promise<number> {
    const now = new Date();
    const dueSchedules = await this.pmRepository.find({
      where: {
        tenantId,
        status: PMStatus.ACTIVE,
        nextDueDate: LessThanOrEqual(now),
        autoGenerateWo: true,
      },
    });

    let generated = 0;
    for (const schedule of dueSchedules) {
      await this.pmQueue.add('generate-wo', {
        scheduleId: schedule.id,
        tenantId,
      });
      generated++;
    }

    return generated;
  }

  private calculateNextDueDate(
    triggerType: PMTriggerType,
    frequency?: PMFrequency,
    customIntervalDays?: number,
  ): Date {
    const now = new Date();
    switch (triggerType) {
      case PMTriggerType.CALENDAR:
        return this.calculateCalendarNextDue(now, frequency, customIntervalDays);
      case PMTriggerType.METER:
      case PMTriggerType.CONDITION:
        return now; // evaluated dynamically based on meter reading or condition
      default:
        return now;
    }
  }

  private calculateCalendarNextDue(now: Date, frequency?: PMFrequency, customIntervalDays?: number): Date {
    const next = new Date(now);
    switch (frequency) {
      case PMFrequency.DAILY: next.setDate(next.getDate() + 1); break;
      case PMFrequency.WEEKLY: next.setDate(next.getDate() + 7); break;
      case PMFrequency.BIWEEKLY: next.setDate(next.getDate() + 14); break;
      case PMFrequency.MONTHLY: next.setMonth(next.getMonth() + 1); break;
      case PMFrequency.QUARTERLY: next.setMonth(next.getMonth() + 3); break;
      case PMFrequency.SEMI_ANNUAL: next.setMonth(next.getMonth() + 6); break;
      case PMFrequency.ANNUAL: next.setFullYear(next.getFullYear() + 1); break;
      case PMFrequency.CUSTOM:
        if (customIntervalDays) next.setDate(next.getDate() + customIntervalDays);
        break;
    }
    return next;
  }
}
