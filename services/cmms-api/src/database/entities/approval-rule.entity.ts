import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum ApprovalDocumentType {
  WORK_REQUEST = 'work_request',
  WORK_ORDER = 'work_order',
  PURCHASE_ORDER = 'purchase_order',
  REQUISITION = 'requisition',
  CONTRACT = 'contract',
}

export enum ApprovalLevelName {
  HEAD_OF_DEPARTMENT = 'head_of_department',
  MANAGING_DIRECTOR = 'managing_director',
  FINANCE_REVIEW = 'finance_review',
  CONTRACT_REVIEW = 'contract_review',
}

@Entity('approval_rules')
@Index(['tenantId', 'documentType', 'isActive'])
export class ApprovalRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'name', length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum', enum: ApprovalDocumentType,
  })
  documentType: ApprovalDocumentType;

  @Column({ name: 'amount_min', type: 'decimal', precision: 20, scale: 2, default: 0 })
  amountMin: number;

  @Column({ name: 'amount_max', type: 'decimal', precision: 20, scale: 2, nullable: true })
  amountMax: number;

  @Column({ name: 'level_count', type: 'int' })
  levelCount: number;

  @Column({ name: 'level_name_1', type: 'enum', enum: ApprovalLevelName })
  levelName1: ApprovalLevelName;

  @Column({ name: 'level_name_2', type: 'enum', enum: ApprovalLevelName, nullable: true })
  levelName2: ApprovalLevelName;

  @Column({ name: 'priority', type: 'int', default: 100 })
  priority: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'created_by' })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
