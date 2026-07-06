import {
  Controller, Get, Post, Put, Body, Param, Query, Headers, ParseUUIDPipe, HttpCode, HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';

@ApiTags('Contracts')
@ApiBearerAuth()
@Controller({ path: 'contracts', version: '1' })
export class ContractsController {
  constructor(private readonly service: ContractsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create a contract' })
  create(@Headers('X-Tenant-ID') tenantId: string, @Body() dto: any) {
    return this.service.create({ ...dto, tenantId });
  }

  @Get()
  @ApiOperation({ summary: 'List contracts' })
  findAll(@Headers('X-Tenant-ID') tenantId: string, @Query() query: any) {
    return this.service.findAll(tenantId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contract by ID' })
  findOne(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.service.findOne(tenantId, id);
  }

  @Put(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update contract' })
  update(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: any,
  ) {
    return this.service.update(tenantId, id, dto);
  }

  @Post(':id/activate')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Activate contract' })
  activate(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('approved_by') approvedBy: string,
  ) {
    return this.service.activate(tenantId, id, approvedBy);
  }

  @Post(':id/suspend')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Suspend contract' })
  suspend(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Body('user_id') userId: string,
  ) {
    return this.service.suspend(tenantId, id, reason, userId);
  }

  @Post(':id/terminate')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Terminate contract' })
  terminate(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body('reason') reason: string,
    @Body('user_id') userId: string,
  ) {
    return this.service.terminate(tenantId, id, reason, userId);
  }

  @Post(':id/milestones/:name/status')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Update milestone status' })
  updateMilestone(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('name') name: string,
    @Body('status') status: string,
    @Body('completed_by') completedBy?: string,
  ) {
    return this.service.updateMilestone(tenantId, id, name, status, completedBy);
  }
}
