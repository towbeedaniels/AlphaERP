import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DocumentTimeline, TimelineEntityType, TimelineAction,
} from '../../database/entities/document-timeline.entity';

export interface TimelineEntry {
  tenantId?: string;
  entityType: TimelineEntityType;
  entityId: string;
  action: TimelineAction;
  actorId?: string;
  actorName?: string;
  actorRole?: string;
  oldStatus?: string;
  newStatus?: string;
  comment?: string;
  metadata?: Record<string, any>;
}

@Injectable()
export class TimelineService {
  private readonly logger = new Logger(TimelineService.name);

  constructor(
    @InjectRepository(DocumentTimeline)
    private timelineRepo: Repository<DocumentTimeline>,
  ) {}

  async add(entry: TimelineEntry): Promise<DocumentTimeline> {
    const record = this.timelineRepo.create(entry);
    return this.timelineRepo.save(record);
  }

  async getForEntity(
    tenantId: string,
    entityType: TimelineEntityType,
    entityId: string,
  ): Promise<DocumentTimeline[]> {
    return this.timelineRepo.find({
      where: { tenantId, entityType, entityId },
      order: { createdAt: 'DESC' },
    });
  }

  async getForEntities(
    tenantId: string,
    entityType: TimelineEntityType,
    entityIds: string[],
  ): Promise<Record<string, DocumentTimeline[]>> {
    if (entityIds.length === 0) return {};
    const records = await this.timelineRepo
      .createQueryBuilder('t')
      .where('t.tenantId = :tenantId', { tenantId })
      .andWhere('t.entityType = :entityType', { entityType })
      .andWhere('t.entityId IN (:...entityIds)', { entityIds })
      .orderBy('t.createdAt', 'DESC')
      .getMany();

    const grouped: Record<string, DocumentTimeline[]> = {};
    for (const id of entityIds) grouped[id] = [];
    for (const r of records) {
      if (!grouped[r.entityId]) grouped[r.entityId] = [];
      grouped[r.entityId].push(r);
    }
    return grouped;
  }
}
