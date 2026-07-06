import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';
import { ApprovalDocumentType, ApprovalLevelName } from './approval-rule.entity';

export enum ApprovalRecordStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SKIPPED = 'skipped',
}

@Entity('approval_records')
@Index(['tenantId', 'documentType', 'documentId'])
@Index(['tenantId', 'assignedApproverId', 'status'])
@Index(['tenantId', 'status'])
export class ApprovalRecord {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({
    type: 'enum', enum: ApprovalDocumentType,
  })
  documentType: ApprovalDocumentType;

  @Column({ name: 'document_id' })
  documentId: string;

  @Column({ type: 'int' })
  level: number;

  @Column({
    type: 'enum', enum: ApprovalLevelName,
  })
  levelName: ApprovalLevelName;

  @Column({ name: 'assigned_approver_id', nullable: true })
  assignedApproverId: string;

  @Column({ name: 'assigned_approver_name', length: 200, nullable: true })
  assignedApproverName: string;

  @Column({ name: 'required_role', length: 50, nullable: true })
  requiredRole: string;

  @Column({ name: 'amount_threshold', type: 'decimal', precision: 20, scale: 2, default: 0 })
  amountThreshold: number;

  @Column({
    type: 'enum', enum: ApprovalRecordStatus, default: ApprovalRecordStatus.PENDING,
  })
  status: ApprovalRecordStatus;

  @Column({ name: 'decided_by_id', nullable: true })
  decidedById: string;

  @Column({ name: 'decided_by_name', length: 200, nullable: true })
  decidedByName: string;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ name: 'decided_at', type: 'timestamptz', nullable: true })
  decidedAt: Date;

  @Column({ name: 'due_at', type: 'timestamptz', nullable: true })
  dueAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
