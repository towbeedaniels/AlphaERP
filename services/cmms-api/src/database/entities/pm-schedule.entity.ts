import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
  UpdateDateColumn, Index,
} from 'typeorm';

export enum PMFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  SEMI_ANNUAL = 'semi_annual',
  ANNUAL = 'annual',
  CUSTOM = 'custom',
}

export enum PMTriggerType {
  CALENDAR = 'calendar',
  METER = 'meter',
  CONDITION = 'condition',
}

export enum PMStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('pm_schedules')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'assetId'])
@Index(['tenantId', 'nextDueDate'])
export class PmSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'asset_id' })
  assetId: string;

  @Column({ name: 'site_id' })
  siteId: string;

  @Column({ name: 'client_id' })
  clientId: string;

  @Column({ type: 'enum', enum: PMTriggerType })
  triggerType: PMTriggerType;

  @Column({ type: 'enum', enum: PMFrequency, nullable: true })
  frequency: PMFrequency;

  @Column({ name: 'custom_interval_days', type: 'int', nullable: true })
  customIntervalDays: number;

  @Column({ name: 'meter_threshold', type: 'decimal', precision: 20, scale: 2, nullable: true })
  meterThreshold: number;

  @Column({ name: 'meter_type', length: 50, nullable: true })
  meterType: string;

  @Column({ name: 'condition_criteria', type: 'jsonb', nullable: true })
  conditionCriteria: Record<string, any>;

  @Column({ type: 'enum', enum: PMStatus, default: PMStatus.ACTIVE })
  status: PMStatus;

  @Column({ name: 'last_done_date', type: 'date', nullable: true })
  lastDoneDate: Date;

  @Column({ name: 'last_meter_reading', type: 'decimal', precision: 20, scale: 2, nullable: true })
  lastMeterReading: number;

  @Column({ name: 'next_due_date', type: 'date', nullable: true })
  nextDueDate: Date;

  @Column({ name: 'next_due_meter', type: 'decimal', precision: 20, scale: 2, nullable: true })
  nextDueMeter: number;

  @Column({ name: 'estimated_duration_minutes', type: 'int', nullable: true })
  estimatedDurationMinutes: number;

  @Column({ name: 'assigned_team', nullable: true })
  assignedTeam: string;

  @Column({ name: 'task_template_id', nullable: true })
  taskTemplateId: string;

  @Column({ type: 'jsonb', nullable: true })
  checklist: Record<string, any>;

  @Column({ name: 'auto_generate_wo', default: true })
  autoGenerateWo: boolean;

  @Column({ name: 'generate_wo_days_before', type: 'int', default: 0 })
  generateWoDaysBefore: number;

  @Column({ name: 'sla_hours', type: 'int', nullable: true })
  slaHours: number;

  @Column({ name: 'total_wo_generated', type: 'int', default: 0 })
  totalWoGenerated: number;

  @Column({ name: 'created_by' })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
