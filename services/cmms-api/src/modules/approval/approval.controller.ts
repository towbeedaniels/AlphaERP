import {
  Controller, Get, Post, Put, Body, Headers, Param, ParseUUIDPipe, Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ApprovalService } from './approval.service';
import { CreateApprovalRuleDto } from './dto/create-approval-rule.dto';
import { ApprovalRule, ApprovalDocumentType } from '../../database/entities/approval-rule.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../database/entities/user.entity';
import { ApprovalRecord } from '../../database/entities/approval-record.entity';

@ApiTags('Approval Matrix')
@ApiBearerAuth()
@Controller({ path: 'approval', version: '1' })
export class ApprovalController {
  constructor(
    private readonly service: ApprovalService,
    @InjectRepository(ApprovalRule)
    private ruleRepo: Repository<ApprovalRule>,
    @InjectRepository(ApprovalRecord)
    private recordRepo: Repository<ApprovalRecord>,
  ) {}

  @Get('rules')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'List approval rules' })
  async listRules(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('documentType') documentType?: ApprovalDocumentType,
  ) {
    const qb = this.ruleRepo.createQueryBuilder('r').where('r.tenantId = :tenantId', { tenantId });
    if (documentType) qb.andWhere('r.documentType = :documentType', { documentType });
    qb.orderBy('r.priority', 'ASC').addOrderBy('r.amountMin', 'ASC');
    return qb.getMany();
  }

  @Post('rules')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create approval rule' })
  async createRule(@Body() dto: CreateApprovalRuleDto) {
    const rule = this.ruleRepo.create(dto);
    return this.ruleRepo.save(rule);
  }

  @Put('rules/:id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update approval rule' })
  async updateRule(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: Partial<ApprovalRule>,
  ) {
    const rule = await this.ruleRepo.findOne({ where: { id, tenantId } });
    if (!rule) throw new Error('Rule not found');
    Object.assign(rule, dto);
    return this.ruleRepo.save(rule);
  }

  @Get('eligible-approvers')
  @ApiOperation({ summary: 'List users eligible to be approvers for a role' })
  async listEligible(
    @Headers('X-Tenant-ID') tenantId: string,
    @Query('role') role: string,
  ) {
    const users = await this.service.listEligibleApprovers(tenantId, role as any);
    return users.map(u => ({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      fullName: `${u.firstName} ${u.lastName}`,
    }));
  }

  @Get('chain/:documentType/:documentId')
  @ApiOperation({ summary: 'Get approval chain for a document' })
  async getChain(
    @Headers('X-Tenant-ID') tenantId: string,
    @Param('documentType') documentType: ApprovalDocumentType,
    @Param('documentId', ParseUUIDPipe) documentId: string,
  ) {
    return this.service.getChain(tenantId, documentType, documentId);
  }

  @Get('pending')
  @ApiOperation({ summary: 'List all pending approval records for the tenant' })
  async pending(@Headers('X-Tenant-ID') tenantId: string) {
    return this.service.getAllPending(tenantId);
  }

  @Get('pending/mine')
  @ApiOperation({ summary: 'Pending approvals assigned to current user' })
  async mine(
    @Headers('X-Tenant-ID') tenantId: string,
    @Headers('X-User-ID') userId: string,
  ) {
    if (!userId) return [];
    return this.service.getPendingForApprover(tenantId, userId);
  }

  @Post('records/:id/assign')
  @ApiOperation({ summary: 'Assign approver to a pending approval record' })
  async assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { approverId: string; approverName: string },
  ) {
    return this.service.assignApprover(id, body.approverId, body.approverName);
  }

  @Post('records/:id/approve')
  @ApiOperation({ summary: 'Approve a record' })
  async approve(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { deciderId: string; deciderName: string; comment?: string },
  ) {
    return this.service.approve(id, body.deciderId, body.deciderName, body.comment);
  }

  @Post('records/:id/reject')
  @ApiOperation({ summary: 'Reject a record' })
  async reject(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: { deciderId: string; deciderName: string; reason: string },
  ) {
    return this.service.reject(id, body.deciderId, body.deciderName, body.reason);
  }
}
