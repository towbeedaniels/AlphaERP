import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum TenantTier {
  STARTER = 'starter',
  PROFESSIONAL = 'professional',
  ENTERPRISE = 'enterprise',
}

@Entity('tenants')
export class Tenant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 50, unique: true })
  slug: string;

  @Column({ type: 'enum', enum: TenantTier, default: TenantTier.STARTER })
  tier: TenantTier;

  @Column({ length: 3, default: 'NGN' })
  currency: string;

  @Column({ length: 2, default: 'NG' })
  countryCode: string;

  @Column({ name: 'tax_id', length: 50, nullable: true })
  taxId: string;

  @Column({ name: 'firs_csid', length: 100, nullable: true })
  firsCsid: string;

  @Column({ name: 'firs_app_accredited', default: false })
  firsAppAccredited: boolean;

  @Column({ name: 'paystack_public_key', nullable: true })
  paystackPublicKey: string;

  @Column({ name: 'paystack_secret_key', nullable: true })
  paystackSecretKey: string;

  @Column({ name: 'flutterwave_public_key', nullable: true })
  flutterwavePublicKey: string;

  @Column({ name: 'flutterwave_secret_key', nullable: true })
  flutterwaveSecretKey: string;

  @Column({ name: 'mono_api_key', nullable: true })
  monoApiKey: string;

  @Column({ type: 'jsonb', nullable: true })
  settings: Record<string, any>;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
