import {
  Controller, Get, Post, Put, Body, Headers, Param, ParseUUIDPipe, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { WorkRequestsService } from './work-requests.service';
import {
  CreateWorkRequestDto, UpdateWorkRequestDto,
} from './dto/create-work-request.dto';
import { WorkRequestStatus } from '../../database/entities/work-request.entity';

@ApiTags('Work Requests')
@ApiBearerAuth()
@Controller({ path: 'work-requests', version: '1' })
export class WorkRequestsController {
  constructor(private readonly service: WorkRequestsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a work request' })
  create(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: CreateWorkRequestDto) {
    return this.service.create({ ...dto, tenantId });
  }

  @Get()
  @ApiOperation({ summary: 'List work requests' })
  findAll(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query() query: any,
  ) {
    return this.service.findAll(tenantId, query);
  }

  @Get('reviewer-queue')
  @ApiOperation({ summary: 'List work requests awaiting CP or audit review' })
  reviewerQueue(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('role') role: string,
  ) {
    return this.service.listForReviewer(tenantId, role);
  }

  @Get('approver-queue')
  @ApiOperation({ summary: 'List work requests awaiting HOD or MD approval' })
  approverQueue(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('role') role: string,
  ) {
    return this.service.listForApprover(tenantId, role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get work request by ID' })
  findOne(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(tenantId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update work request (only while in editable status)' })
  update(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateWorkRequestDto,
  ) {
    return this.service.update(tenantId, id, dto);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit work request for review' })
  submit(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { actorId: string; actorName: string },
  ) {
    return this.service.submit(tenantId, id, body.actorId, body.actorName);
  }

  @Post(':id/cp-review')
  @ApiOperation({ summary: 'CP review accept or reject' })
  cpReview(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { actorId: string; actorName: string; accept: boolean; comment?: string },
  ) {
    return this.service.cpReview(tenantId, id, body.actorId, body.actorName, body.accept, body.comment);
  }

  @Post(':id/audit-review')
  @ApiOperation({ summary: 'Audit review accept or reject' })
  auditReview(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { actorId: string; actorName: string; accept: boolean; comment?: string },
  ) {
    return this.service.auditReview(tenantId, id, body.actorId, body.actorName, body.accept, body.comment);
  }

  @Post(':id/convert')
  @ApiOperation({ summary: 'Convert approved work request to a Work Order' })
  convert(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { actorId: string },
  ) {
    return this.service.convertToWorkOrder(tenantId, id, body.actorId);
  }

  @Get(':id/timeline')
  @ApiOperation({ summary: 'Get timeline for a work request' })
  timeline(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.getTimeline(tenantId, id);
  }

  @Get(':id/approval-chain')
  @ApiOperation({ summary: 'Get approval chain for a work request' })
  approvalChain(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.getApprovalChain(tenantId, id);
  }
}
