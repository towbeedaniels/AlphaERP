import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum SupplierStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  BLACKLISTED = 'blacklisted',
}

@Entity('suppliers')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'tin'], { unique: true })
export class Supplier {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'supplier_code', length: 50 })
  supplierCode: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 200, nullable: true })
  tradingName: string;

  @Column({ length: 50, nullable: true })
  tin: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 50, nullable: true })
  phone: string;

  @Column({ type: 'text', nullable: true })
  address: string;

  @Column({ length: 100, nullable: true })
  city: string;

  @Column({ length: 100, nullable: true })
  state: string;

  @Column({ type: 'enum', enum: SupplierStatus, default: SupplierStatus.ACTIVE })
  status: SupplierStatus;

  @Column({ length: 50, nullable: true })
  paymentTerms: string;

  @Column({ name: 'credit_limit', type: 'decimal', precision: 20, scale: 2, default: 0 })
  creditLimit: number;

  @Column({ name: 'lead_time_days', type: 'int', default: 0 })
  leadTimeDays: number;

  @Column({ type: 'jsonb', nullable: true })
  categories: string[];

  @Column({ name: 'bank_account_name', length: 200, nullable: true })
  bankAccountName: string;

  @Column({ name: 'bank_account_number', length: 20, nullable: true })
  bankAccountNumber: string;

  @Column({ name: 'bank_name', length: 100, nullable: true })
  bankName: string;

  @Column({ name: 'bank_code', length: 10, nullable: true })
  bankCode: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any>;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ name: 'created_by' })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
