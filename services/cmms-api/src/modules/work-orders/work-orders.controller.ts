import {
  Controller, Get, Post, Put, Body, Param, Query,
  ParseUUIDPipe, Headers, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WorkOrdersService } from './work-orders.service';
import { CreateWorkOrderDto } from './dto/create-work-order.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { CompleteWorkOrderDto } from './dto/complete-work-order.dto';

@ApiTags('Work Orders')
@ApiBearerAuth()
@Controller({ path: 'work-orders', version: '1' })
export class WorkOrdersController {
  constructor(private readonly service: WorkOrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a work order' })
  create(
    @Headers('X-Tenant-ID') tenantId: string,
    @Body() dto: CreateWorkOrderDto,
  ) {
    return this.service.create({ ...dto, tenantId });
  }

  @Get()
  @ApiOperation({ summary: 'List work orders' })
  findAll(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query() query: any,
  ) {
    const filters = { ...query };
    if (query.is_invoiced !== undefined) {
      filters.isInvoiced = query.is_invoiced === 'true' || query.is_invoiced === true;
    }
    if (query.is_vendor_validated !== undefined) {
      filters.isVendorValidated = query.is_vendor_validated === 'true' || query.is_vendor_validated === true;
    }
    return this.service.findAll(tenantId, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get work order by ID' })
  findOne(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update work order' })
  update(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWorkOrderDto,
  ) {
    return this.service.update(tenantId, id, dto);
  }

  @Post(':id/assign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign work order to technician' })
  assign(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('assigned_to') assignedTo: string,
    @Body('assigned_team') assignedTeam?: string,
  ) {
    return this.service.assign(tenantId, id, assignedTo, assignedTeam);
  }

  @Post(':id/start')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Start work on work order' })
  startWork(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('user_id') userId: string,
  ) {
    return this.service.startWork(tenantId, id, userId);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Complete work order' })
  complete(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CompleteWorkOrderDto,
  ) {
    return this.service.complete(tenantId, id, dto);
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve completed work order' })
  approve(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('approved_by') approvedBy: string,
    @Body('actor_name') actorName?: string,
  ) {
    return this.service.approve(tenantId, id, approvedBy, actorName);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel work order' })
  cancel(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Body('user_id') userId: string,
  ) {
    return this.service.cancel(tenantId, id, reason, userId);
  }

  @Post(':id/validate-vendor')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark work order as vendor-validated (procurement)' })
  validateVendor(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('validated_by') validatedBy: string,
    @Body('actor_name') actorName?: string,
  ) {
    return this.service.markVendorValidated(tenantId, id, validatedBy, actorName);
  }

  @Post(':id/generate-invoice')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Generate invoice for completed work order (finance)' })
  generateInvoice(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('actor_id') actorId: string,
    @Body('actor_name') actorName: string,
  ) {
    return this.service.generateInvoice(tenantId, id, actorId, actorName);
  }
}
