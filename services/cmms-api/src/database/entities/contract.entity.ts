import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum ContractType {
  FIXED_PRICE = 'fixed_price',
  LUMP_SUM = 'lump_sum',
  TIME_MATERIALS = 'time_materials',
  PER_VISIT = 'per_visit',
  MANAGED_SERVICE = 'managed_service',
}

export enum ContractStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
  TERMINATED = 'terminated',
}

export enum SLAViolationAction {
  CREDIT = 'credit',
  PENALTY = 'penalty',
  ESCALATION = 'escalation',
  TERMINATION = 'termination',
}

@Entity('contracts')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'clientId'])
@Index(['tenantId', 'contractNumber'], { unique: true })
export class Contract {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'contract_number', length: 50 })
  contractNumber: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: ContractType })
  contractType: ContractType;

  @Column({ type: 'enum', enum: ContractStatus, default: ContractStatus.DRAFT })
  status: ContractStatus;

  @Column({ name: 'client_id' })
  clientId: string;

  @Column({ name: 'site_ids', type: 'jsonb', nullable: true })
  siteIds: string[];

  @Column({ name: 'asset_ids', type: 'jsonb', nullable: true })
  assetIds: string[];

  @Column({ name: 'start_date', type: 'date' })
  startDate: Date;

  @Column({ name: 'end_date', type: 'date' })
  endDate: Date;

  @Column({ name: 'renewal_type', length: 20, default: 'auto' })
  renewalType: 'auto' | 'manual' | 'none';

  @Column({ name: 'notice_period_days', type: 'int', default: 30 })
  noticePeriodDays: number;

  @Column({ name: 'billing_frequency', length: 20, default: 'monthly' })
  billingFrequency: 'weekly' | 'monthly' | 'quarterly' | 'semi_annual' | 'annual';

  @Column({ type: 'decimal', precision: 20, scale: 2, default: 0 })
  contractValue: number;

  @Column({ length: 3, default: 'NGN' })
  currency: string;

  @Column({ type: 'jsonb', nullable: true })
  rateCard: RateCardEntry[];

  @Column({ type: 'jsonb', nullable: true })
  slaRules: SLARule[];

  @Column({ type: 'jsonb', nullable: true })
  milestones: Milestone[];

  @Column({ type: 'jsonb', nullable: true })
  penaltyRules: PenaltyRule[];

  @Column({ name: 'invoice_trigger', length: 30, default: 'monthly' })
  invoiceTrigger: 'milestone' | 'monthly' | 'quarterly' | 'completion';

  @Column({ name: 'day_of_month', type: 'int', default: 1 })
  dayOfMonth: number;

  @Column({ name: 'approved_by', nullable: true })
  approvedBy: string;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date;

  @Column({ name: 'termination_reason', type: 'text', nullable: true })
  terminationReason: string;

  @Column({ name: 'sla_credits_issued', type: 'decimal', precision: 20, scale: 2, default: 0 })
  slaCreditsIssued: number;

  @Column({ name: 'sla_penalties_incurred', type: 'decimal', precision: 20, scale: 2, default: 0 })
  slaPenaltiesIncurred: number;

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

export interface RateCardEntry {
  itemCode: string;
  description: string;
  unit: string;
  unitPrice: number;
  category: 'labor' | 'parts' | 'travel' | 'other';
  frequency?: 'hourly' | 'daily' | 'per_visit' | 'monthly' | 'fixed';
}

export interface SLARule {
  priority: 'low' | 'medium' | 'high' | 'critical' | 'emergency';
  responseTimeMinutes: number;
  resolutionTimeMinutes: number;
  uptimePercent?: number;
  availabilityWindow?: 'business_hours' | '24x7';
  businessHoursStart?: string;
  businessHoursEnd?: string;
  escalationAfterMinutes?: number;
  escalationContact?: string;
}

export interface Milestone {
  name: string;
  description: string;
  dueDate: Date;
  completionDate?: Date;
  value: number;
  status: 'pending' | 'completed' | 'overdue' | 'cancelled';
  invoiceTrigger: boolean;
}

export interface PenaltyRule {
  condition: 'sla_breach' | 'uptime_below' | 'milestone_miss' | 'completion_delay';
  threshold: number;
  penaltyType: 'credit_percent' | 'credit_fixed' | 'penalty_fixed' | 'escalation';
  penaltyValue: number;
  maxApplications: number;
  description: string;
}
