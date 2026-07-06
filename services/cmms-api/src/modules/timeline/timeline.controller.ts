import {
  Controller, Get, Headers, Param, ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TimelineService } from './timeline.service';
import { TimelineEntityType } from '../../database/entities/document-timeline.entity';

@ApiTags('Timeline')
@ApiBearerAuth()
@Controller({ path: 'timeline', version: '1' })
export class TimelineController {
  constructor(private readonly service: TimelineService) {}

  @Get(':entityType/:entityId')
  @ApiOperation({ summary: 'Get timeline for a document' })
  async getForEntity(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('entityType') entityType: TimelineEntityType,
    @Param('entityId', ParseUUIDPipe) entityId: string,
  ) {
    return this.service.getForEntity(tenantId, entityType, entityId);
  }
}
