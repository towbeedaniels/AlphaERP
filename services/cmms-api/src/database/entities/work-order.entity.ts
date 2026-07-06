import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn,
  CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum WorkOrderStatus {
  DRAFT = 'draft',
  PENDING_ASSIGNMENT = 'pending_assignment',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  ON_HOLD = 'on_hold',
  PENDING_APPROVAL = 'pending_approval',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  CLOSED = 'closed',
}

export enum WorkOrderPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency',
}

export enum WorkOrderType {
  CORRECTIVE = 'corrective',
  PREVENTIVE = 'preventive',
  PREDICTIVE = 'predictive',
  EMERGENCY = 'emergency',
  INSPECTION = 'inspection',
  INSTALLATION = 'installation',
  CUSTOMER_REQUEST = 'customer_request',
}

@Entity('work_orders')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'assignedTo'])
@Index(['tenantId', 'assetId'])
@Index(['tenantId', 'siteId'])
@Index(['tenantId', 'woNumber'], { unique: true })
export class WorkOrder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'wo_number', length: 50 })
  woNumber: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: WorkOrderStatus,
    default: WorkOrderStatus.DRAFT,
  })
  status: WorkOrderStatus;

  @Column({
    type: 'enum',
    enum: WorkOrderType,
    default: WorkOrderType.CORRECTIVE,
  })
  type: WorkOrderType;

  @Column({
    type: 'enum',
    enum: WorkOrderPriority,
    default: WorkOrderPriority.MEDIUM,
  })
  priority: WorkOrderPriority;

  @Column({ name: 'asset_id', nullable: true })
  assetId: string;

  @Column({ name: 'site_id' })
  siteId: string;

  @Column({ name: 'client_id' })
  clientId: string;

  @Column({ name: 'contract_id', nullable: true })
  contractId: string;

  @Column({ name: 'reported_by', nullable: true })
  reportedBy: string;

  @Column({ name: 'assigned_to', nullable: true })
  assignedTo: string;

  @Column({ name: 'assigned_team', nullable: true })
  assignedTeam: string;

  @Column({ name: 'scheduled_start', type: 'timestamptz', nullable: true })
  scheduledStart: Date;

  @Column({ name: 'scheduled_end', type: 'timestamptz', nullable: true })
  scheduledEnd: Date;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date;

  @Column({ name: 'completed_at', type: 'timestamptz', nullable: true })
  completedAt: Date;

  @Column({ name: 'actual_labor_hours', type: 'decimal', precision: 10, scale: 2, default: 0 })
  actualLaborHours: number;

  @Column({ name: 'labor_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  laborCost: number;

  @Column({ name: 'parts_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  partsCost: number;

  @Column({ name: 'subcon_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  subconCost: number;

  @Column({ name: 'other_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  otherCost: number;

  @Column({ name: 'total_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  totalCost: number;

  @Column({ name: 'resolution_notes', type: 'text', nullable: true })
  resolutionNotes: string;

  @Column({ name: 'cause_category', length: 100, nullable: true })
  causeCategory: string;

  @Column({ name: 'failure_code', length: 50, nullable: true })
  failureCode: string;

  @Column({ name: 'downtime_minutes', type: 'int', default: 0 })
  downtimeMinutes: number;

  @Column({ name: 'sla_deadline', type: 'timestamptz', nullable: true })
  slaDeadline: Date;

  @Column({ name: 'sla_breached', default: false })
  slaBreached: boolean;

  @Column({ name: 'sla_penalty', type: 'decimal', precision: 20, scale: 2, default: 0 })
  slaPenalty: number;

  @Column({ name: 'pm_schedule_id', nullable: true })
  pmScheduleId: string;

  @Column({ name: 'invoice_id', nullable: true })
  invoiceId: string;

  @Column({ name: 'invoice_number', length: 50, nullable: true })
  invoiceNumber: string;

  @Column({ name: 'is_invoiced', default: false })
  isInvoiced: boolean;

  @Column({ name: 'is_vendor_validated', default: false })
  isVendorValidated: boolean;

  @Column({ name: 'vendor_validated_by', nullable: true })
  vendorValidatedBy: string;

  @Column({ name: 'vendor_validated_at', type: 'timestamptz', nullable: true })
  vendorValidatedAt: Date;

  @Column({ type: 'jsonb', nullable: true })
  checklist: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  signature: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  photos: string[];

  @Column({ name: 'created_by' })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ name: 'completed_by', nullable: true })
  completedBy: string;

  @Column({ name: 'approved_by', nullable: true })
  approvedBy: string;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date;
}
