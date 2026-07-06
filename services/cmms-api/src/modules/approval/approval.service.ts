import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import {
  ApprovalRule, ApprovalDocumentType, ApprovalLevelName,
} from '../../database/entities/approval-rule.entity';
import {
  ApprovalRecord, ApprovalRecordStatus,
} from '../../database/entities/approval-record.entity';
import { User, UserRole } from '../../database/entities/user.entity';
import { TimelineService } from '../timeline/timeline.service';
import { WorkRequest } from '../../database/entities/work-request.entity';
import {
  TimelineEntityType, TimelineAction,
} from '../../database/entities/document-timeline.entity';

export interface ApprovalChainInput {
  tenantId: string;
  documentType: ApprovalDocumentType;
  documentId: string;
  amount: number;
  createdBy: string;
}

@Injectable()
export class ApprovalService {
  private readonly logger = new Logger(ApprovalService.name);

  constructor(
    @InjectRepository(ApprovalRule)
    private ruleRepo: Repository<ApprovalRule>,
    @InjectRepository(ApprovalRecord)
    private recordRepo: Repository<ApprovalRecord>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(WorkRequest)
    private wrRepo: Repository<WorkRequest>,
    private timelineService: TimelineService,
  ) {}

  async findApplicableRule(
    tenantId: string,
    documentType: ApprovalDocumentType,
    amount: number,
  ): Promise<ApprovalRule | null> {
    const rules = await this.ruleRepo
      .createQueryBuilder('r')
      .where('r.tenantId = :tenantId', { tenantId })
      .andWhere('r.documentType = :documentType', { documentType })
      .andWhere('r.isActive = true')
      .andWhere('r.amountMin <= :amount', { amount })
      .andWhere('(r.amountMax IS NULL OR r.amountMax >= :amount)', { amount })
      .orderBy('r.priority', 'ASC')
      .addOrderBy('r.amountMax', 'ASC')
      .getMany();

    if (rules.length === 0) return null;
    return rules[0];
  }

  async createChain(input: ApprovalChainInput): Promise<ApprovalRecord[]> {
    const rule = await this.findApplicableRule(input.tenantId, input.documentType, input.amount);

    if (!rule) {
      this.logger.warn(
        `No approval rule found for ${input.documentType} amount ${input.amount} tenant ${input.tenantId}`,
      );
      return [];
    }

    const records: ApprovalRecord[] = [];

    const level1Role = this.roleForLevel(rule.levelName1);
    const level1 = this.recordRepo.create({
      tenantId: input.tenantId,
      documentType: input.documentType,
      documentId: input.documentId,
      level: 1,
      levelName: rule.levelName1,
      requiredRole: level1Role,
      amountThreshold: rule.amountMin,
      status: ApprovalRecordStatus.PENDING,
    });
    records.push(await this.recordRepo.save(level1));

    if (rule.levelCount >= 2 && rule.levelName2) {
      const level2Role = this.roleForLevel(rule.levelName2);
      const level2 = this.recordRepo.create({
        tenantId: input.tenantId,
        documentType: input.documentType,
        documentId: input.documentId,
        level: 2,
        levelName: rule.levelName2,
        requiredRole: level2Role,
        amountThreshold: rule.amountMin,
        status: ApprovalRecordStatus.PENDING,
      });
      records.push(await this.recordRepo.save(level2));
    }

    await this.timelineService.add({
      tenantId: input.tenantId,
      entityType: this.toTimelineEntity(input.documentType),
      entityId: input.documentId,
      action: TimelineAction.APPROVAL_REQUESTED,
      actorId: input.createdBy,
      comment: `Approval chain created: ${rule.levelCount} level(s) - ${rule.levelName1}${rule.levelName2 ? ', ' + rule.levelName2 : ''}`,
    });

    return records;
  }

  async listEligibleApprovers(
    tenantId: string,
    role: UserRole,
  ): Promise<User[]> {
    return this.userRepo.find({
      where: { tenantId, role, isActive: true },
      order: { firstName: 'ASC' },
    });
  }

  async assignApprover(
    recordId: string,
    approverId: string,
    approverName: string,
  ): Promise<ApprovalRecord> {
    const record = await this.recordRepo.findOne({ where: { id: recordId } });
    if (!record) throw new NotFoundException('Approval record not found');
    if (record.status !== ApprovalRecordStatus.PENDING) {
      throw new BadRequestException(`Cannot assign approver to ${record.status} record`);
    }

    record.assignedApproverId = approverId;
    record.assignedApproverName = approverName;
    return this.recordRepo.save(record);
  }

  async approve(
    recordId: string,
    deciderId: string,
    deciderName: string,
    comment?: string,
  ): Promise<{ record: ApprovalRecord; chainComplete: boolean }> {
    const record = await this.recordRepo.findOne({ where: { id: recordId } });
    if (!record) throw new NotFoundException('Approval record not found');
    if (record.status !== ApprovalRecordStatus.PENDING) {
      throw new BadRequestException(`Cannot approve ${record.status} record`);
    }
    if (record.assignedApproverId && record.assignedApproverId !== deciderId) {
      throw new BadRequestException('Only the assigned approver can approve this record');
    }

    record.status = ApprovalRecordStatus.APPROVED;
    record.decidedById = deciderId;
    record.decidedByName = deciderName;
    record.decidedAt = new Date();
    record.comment = comment || '';
    await this.recordRepo.save(record);

    const allRecords = await this.recordRepo.find({
      where: {
        tenantId: record.tenantId,
        documentType: record.documentType,
        documentId: record.documentId,
      },
      order: { level: 'ASC' },
    });

    const chainComplete = allRecords.every(r => r.status === ApprovalRecordStatus.APPROVED);

    if (chainComplete && record.documentType === ApprovalDocumentType.WORK_REQUEST) {
      const wr = await this.wrRepo.findOne({
        where: { id: record.documentId, tenantId: record.tenantId },
      });
      if (wr) {
        wr.status = 'approved' as any;
        wr.approvedAt = new Date();
        wr.currentApprovalLevel = wr.totalApprovalLevels;
        await this.wrRepo.save(wr);
      }
    }

    await this.timelineService.add({
      tenantId: record.tenantId,
      entityType: this.toTimelineEntity(record.documentType),
      entityId: record.documentId,
      action: TimelineAction.APPROVED,
      actorId: deciderId,
      actorName: deciderName,
      comment: comment || `Level ${record.level} (${record.levelName}) approved`,
      metadata: { level: record.level, levelName: record.levelName, chainComplete },
    });

    return { record, chainComplete };
  }

  async reject(
    recordId: string,
    deciderId: string,
    deciderName: string,
    reason: string,
  ): Promise<{ record: ApprovalRecord; chainRejected: boolean }> {
    const record = await this.recordRepo.findOne({ where: { id: recordId } });
    if (!record) throw new NotFoundException('Approval record not found');
    if (record.status !== ApprovalRecordStatus.PENDING) {
      throw new BadRequestException(`Cannot reject ${record.status} record`);
    }
    if (record.assignedApproverId && record.assignedApproverId !== deciderId) {
      throw new BadRequestException('Only the assigned approver can reject this record');
    }

    record.status = ApprovalRecordStatus.REJECTED;
    record.decidedById = deciderId;
    record.decidedByName = deciderName;
    record.decidedAt = new Date();
    record.comment = reason;
    await this.recordRepo.save(record);

    const allRecords = await this.recordRepo.find({
      where: {
        tenantId: record.tenantId,
        documentType: record.documentType,
        documentId: record.documentId,
      },
    });
    for (const r of allRecords) {
      if (r.id !== record.id && r.status === ApprovalRecordStatus.PENDING) {
        r.status = ApprovalRecordStatus.SKIPPED;
        await this.recordRepo.save(r);
      }
    }

    await this.timelineService.add({
      tenantId: record.tenantId,
      entityType: this.toTimelineEntity(record.documentType),
      entityId: record.documentId,
      action: TimelineAction.REJECTED,
      actorId: deciderId,
      actorName: deciderName,
      comment: reason,
      metadata: { level: record.level, levelName: record.levelName },
    });

    return { record, chainRejected: true };
  }

  async getChain(
    tenantId: string,
    documentType: ApprovalDocumentType,
    documentId: string,
  ): Promise<ApprovalRecord[]> {
    return this.recordRepo.find({
      where: { tenantId, documentType, documentId },
      order: { level: 'ASC' },
    });
  }

  async getPendingForApprover(
    tenantId: string,
    approverId: string,
  ): Promise<ApprovalRecord[]> {
    return this.recordRepo.find({
      where: {
        tenantId,
        assignedApproverId: approverId,
        status: ApprovalRecordStatus.PENDING,
      },
      order: { createdAt: 'ASC' },
    });
  }

  async getPendingForRole(
    tenantId: string,
    role: UserRole,
  ): Promise<ApprovalRecord[]> {
    return this.recordRepo
      .createQueryBuilder('r')
      .where('r.tenantId = :tenantId', { tenantId })
      .andWhere('r.requiredRole = :role', { role })
      .andWhere('r.status = :status', { status: ApprovalRecordStatus.PENDING })
      .andWhere('r.assignedApproverId IS NULL')
      .orderBy('r.createdAt', 'ASC')
      .getMany();
  }

  async getAllPending(tenantId: string): Promise<ApprovalRecord[]> {
    return this.recordRepo.find({
      where: { tenantId, status: ApprovalRecordStatus.PENDING },
      order: { createdAt: 'ASC' },
    });
  }

  private roleForLevel(level: ApprovalLevelName): string {
    switch (level) {
      case ApprovalLevelName.HEAD_OF_DEPARTMENT:
        return UserRole.HOD;
      case ApprovalLevelName.MANAGING_DIRECTOR:
        return UserRole.MD;
      case ApprovalLevelName.FINANCE_REVIEW:
        return UserRole.FINANCE;
      case ApprovalLevelName.CONTRACT_REVIEW:
        return UserRole.PROCUREMENT;
      default:
        return UserRole.ADMIN;
    }
  }

  private toTimelineEntity(docType: ApprovalDocumentType): TimelineEntityType {
    switch (docType) {
      case ApprovalDocumentType.WORK_REQUEST:
        return TimelineEntityType.WORK_REQUEST;
      case ApprovalDocumentType.WORK_ORDER:
        return TimelineEntityType.WORK_ORDER;
      case ApprovalDocumentType.PURCHASE_ORDER:
        return TimelineEntityType.PURCHASE_ORDER;
      case ApprovalDocumentType.REQUISITION:
        return TimelineEntityType.REQUISITION;
      case ApprovalDocumentType.CONTRACT:
        return TimelineEntityType.CONTRACT;
      default:
        return TimelineEntityType.WORK_ORDER;
    }
  }
}
