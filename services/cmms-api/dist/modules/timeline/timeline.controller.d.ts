import { TimelineService } from './timeline.service';
import { TimelineEntityType } from '../../database/entities/document-timeline.entity';
export declare class TimelineController {
    private readonly service;
    constructor(service: TimelineService);
    getForEntity(tenantId: string, entityType: TimelineEntityType, entityId: string): Promise<import("../../database/entities/document-timeline.entity").DocumentTimeline[]>;
}
