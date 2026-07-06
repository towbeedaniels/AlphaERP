import { Repository } from 'typeorm';
import { DocumentTimeline, TimelineEntityType, TimelineAction } from '../../database/entities/document-timeline.entity';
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
export declare class TimelineService {
    private timelineRepo;
    private readonly logger;
    constructor(timelineRepo: Repository<DocumentTimeline>);
    add(entry: TimelineEntry): Promise<DocumentTimeline>;
    getForEntity(tenantId: string, entityType: TimelineEntityType, entityId: string): Promise<DocumentTimeline[]>;
    getForEntities(tenantId: string, entityType: TimelineEntityType, entityIds: string[]): Promise<Record<string, DocumentTimeline[]>>;
}
