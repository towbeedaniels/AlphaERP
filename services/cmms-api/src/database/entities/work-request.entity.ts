import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum WorkRequestType {
  CORRECTIVE = 'corrective',
  PREVENTIVE = 'preventive',
  INSTALLATION = 'installation',
  INSPECTION = 'inspection',
  PROCUREMENT = 'procurement',
}

export enum WorkRequestPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency',
}

export enum WorkRequestStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_CP_REVIEW = 'under_cp_review',
  UNDER_AUDIT_REVIEW = 'under_audit_review',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CONVERTED = 'converted',
  CANCELLED = 'cancelled',
}

@Entity('work_requests')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'requesterId'])
@Index(['tenantId', 'wrNumber'], { unique: true })
@Index(['tenantId', 'type'])
export class WorkRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'wr_number', length: 50 })
  wrNumber: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: WorkRequestType, default: WorkRequestType.CORRECTIVE })
  type: WorkRequestType;

  @Column({ type: 'enum', enum: WorkRequestPriority, default: WorkRequestPriority.MEDIUM })
  priority: WorkRequestPriority;

  @Column({
    type: 'enum', enum: WorkRequestStatus, default: WorkRequestStatus.DRAFT,
  })
  status: WorkRequestStatus;

  @Column({ name: 'requester_id' })
  requesterId: string;

  @Column({ name: 'requester_name', length: 200 })
  requesterName: string;

  @Column({ name: 'requester_email', length: 200, nullable: true })
  requesterEmail: string;

  @Column({ name: 'requester_phone', length: 50, nullable: true })
  requesterPhone: string;

  @Column({ name: 'cp_reviewer_id', nullable: true })
  cpReviewerId: string;

  @Column({ name: 'cp_reviewed_at', type: 'timestamptz', nullable: true })
  cpReviewedAt: Date;

  @Column({ name: 'cp_comment', type: 'text', nullable: true })
  cpComment: string;

  @Column({ name: 'auditor_id', nullable: true })
  auditorId: string;

  @Column({ name: 'audited_at', type: 'timestamptz', nullable: true })
  auditedAt: Date;

  @Column({ name: 'audit_comment', type: 'text', nullable: true })
  auditComment: string;

  @Column({ name: 'site_id' })
  siteId: string;

  @Column({ name: 'client_id' })
  clientId: string;

  @Column({ name: 'contract_id', nullable: true })
  contractId: string;

  @Column({ name: 'asset_id', nullable: true })
  assetId: string;

  @Column({ name: 'estimated_amount', type: 'decimal', precision: 20, scale: 2, default: 0 })
  estimatedAmount: number;

  @Column({ name: 'approved_amount', type: 'decimal', precision: 20, scale: 2, default: 0 })
  approvedAmount: number;

  @Column({ name: 'currency', length: 3, default: 'NGN' })
  currency: string;

  @Column({ name: 'current_approval_level', type: 'int', default: 0 })
  currentApprovalLevel: number;

  @Column({ name: 'total_approval_levels', type: 'int', default: 0 })
  totalApprovalLevels: number;

  @Column({ name: 'converted_to_id', nullable: true })
  convertedToId: string;

  @Column({ name: 'converted_to_type', length: 50, nullable: true })
  convertedToType: string;

  @Column({ name: 'converted_at', type: 'timestamptz', nullable: true })
  convertedAt: Date;

  @Column({ name: 'rejected_by_id', nullable: true })
  rejectedById: string;

  @Column({ name: 'rejection_reason', type: 'text', nullable: true })
  rejectionReason: string;

  @Column({ name: 'rejected_at', type: 'timestamptz', nullable: true })
  rejectedAt: Date;

  @Column({ name: 'submitted_at', type: 'timestamptz', nullable: true })
  submittedAt: Date;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  attachments: string[];

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ name: 'created_by' })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
