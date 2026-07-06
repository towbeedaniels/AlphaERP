import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index,
} from 'typeorm';

export enum TimelineEntityType {
  WORK_REQUEST = 'work_request',
  WORK_ORDER = 'work_order',
  PURCHASE_ORDER = 'purchase_order',
  REQUISITION = 'requisition',
  CONTRACT = 'contract',
  INVOICE = 'invoice',
  ASSET = 'asset',
}

export enum TimelineAction {
  CREATED = 'created',
  UPDATED = 'updated',
  SUBMITTED = 'submitted',
  REVIEW_STARTED = 'review_started',
  REVIEWED = 'reviewed',
  REVIEW_REJECTED = 'review_rejected',
  APPROVAL_REQUESTED = 'approval_requested',
  APPROVAL_LEVEL_ASSIGNED = 'approval_level_assigned',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CONVERTED = 'converted',
  ASSIGNED = 'assigned',
  STARTED = 'started',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
  COMMENT_ADDED = 'comment_added',
  STATUS_CHANGED = 'status_changed',
  ATTACHMENT_ADDED = 'attachment_added',
  INVOICED = 'invoiced',
  VENDOR_VALIDATED = 'vendor_validated',
}

@Entity('document_timeline')
@Index(['tenantId', 'entityType', 'entityId'])
@Index(['tenantId', 'createdAt'])
export class DocumentTimeline {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({
    type: 'enum', enum: TimelineEntityType,
  })
  entityType: TimelineEntityType;

  @Column({ name: 'entity_id' })
  entityId: string;

  @Column({
    type: 'enum', enum: TimelineAction,
  })
  action: TimelineAction;

  @Column({ name: 'actor_id', nullable: true })
  actorId: string;

  @Column({ name: 'actor_name', length: 200, nullable: true })
  actorName: string;

  @Column({ name: 'actor_role', length: 50, nullable: true })
  actorRole: string;

  @Column({ name: 'old_status', length: 50, nullable: true })
  oldStatus: string;

  @Column({ name: 'new_status', length: 50, nullable: true })
  newStatus: string;

  @Column({ type: 'text', nullable: true })
  comment: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
