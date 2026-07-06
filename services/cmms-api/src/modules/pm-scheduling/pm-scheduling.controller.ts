import {
  Controller, Get, Post, Put, Body, Param, Query, Headers,
  ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PmSchedulingService } from './pm-scheduling.service';
import { CreatePmScheduleDto } from './dto/create-pm-schedule.dto';
import { UpdatePmScheduleDto } from './dto/update-pm-schedule.dto';

@ApiTags('PM Scheduling')
@Controller({ path: 'pm-schedules', version: '1' })
export class PmSchedulingController {
  constructor(private readonly service: PmSchedulingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a preventive maintenance schedule' })
  create(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: CreatePmScheduleDto) {
    return this.service.create({ ...dto, tenantId });
  }

  @Get()
  @ApiOperation({ summary: 'List PM schedules' })
  findAll(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get PM schedule by ID' })
  findOne(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update PM schedule' })
  update(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePmScheduleDto,
  ) {
    return this.service.update(tenantId, id, dto);
  }

  @Post('generate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Manually trigger PM work order generation' })
  generate(@Headers('X-Tenant-ID') tenantId: string) {
    return this.service.generateWorkOrders(tenantId);
  }
}
