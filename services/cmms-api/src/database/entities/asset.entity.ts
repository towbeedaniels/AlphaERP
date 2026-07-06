import {
  Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn,
  UpdateDateColumn, Index,
} from 'typeorm';

export enum AssetStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  UNDER_MAINTENANCE = 'under_maintenance',
  DECOMMISSIONED = 'decommissioned',
  ON_LOAN = 'on_loan',
}

export enum AssetCategory {
  HVAC = 'hvac',
  ELECTRICAL = 'electrical',
  PLUMBING = 'plumbing',
  FIRE_SAFETY = 'fire_safety',
  SECURITY = 'security',
  STRUCTURAL = 'structural',
  IT_EQUIPMENT = 'it_equipment',
  FURNITURE = 'furniture',
  VEHICLE = 'vehicle',
  GROUNDS = 'grounds',
  OTHER = 'other',
}

@Entity('assets')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'siteId'])
@Index(['tenantId', 'category'])
@Index(['tenantId', 'assetCode'], { unique: true })
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'asset_code', length: 50 })
  assetCode: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: AssetCategory })
  category: AssetCategory;

  @Column({ type: 'enum', enum: AssetStatus, default: AssetStatus.ACTIVE })
  status: AssetStatus;

  @Column({ name: 'site_id' })
  siteId: string;

  @Column({ name: 'client_id' })
  clientId: string;

  @Column({ name: 'parent_asset_id', nullable: true })
  parentAssetId: string;

  @Column({ name: 'manufacturer', length: 100, nullable: true })
  manufacturer: string;

  @Column({ name: 'model', length: 100, nullable: true })
  model: string;

  @Column({ name: 'serial_number', length: 100, nullable: true })
  serialNumber: string;

  @Column({ name: 'barcode', length: 100, nullable: true })
  barcode: string;

  @Column({ name: 'location', length: 200, nullable: true })
  location: string;

  @Column({ name: 'floor', length: 50, nullable: true })
  floor: string;

  @Column({ name: 'room', length: 50, nullable: true })
  room: string;

  @Column({ name: 'install_date', type: 'date', nullable: true })
  installDate: Date;

  @Column({ name: 'warranty_expiry', type: 'date', nullable: true })
  warrantyExpiry: Date;

  @Column({ name: 'life_expectancy_years', type: 'int', nullable: true })
  lifeExpectancyYears: number;

  @Column({ name: 'replacement_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  replacementCost: number;

  @Column({ name: 'current_value', type: 'decimal', precision: 20, scale: 2, default: 0 })
  currentValue: number;

  @Column({ name: 'purchase_date', type: 'date', nullable: true })
  purchaseDate: Date;

  @Column({ name: 'purchase_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  purchaseCost: number;

  @Column({ name: 'vendor_id', nullable: true })
  vendorId: string;

  @Column({ name: 'meter_type', length: 50, nullable: true })
  meterType: string;

  @Column({ name: 'meter_unit', length: 20, nullable: true })
  meterUnit: string;

  @Column({ name: 'meter_value', type: 'decimal', precision: 20, scale: 2, default: 0 })
  meterValue: number;

  @Column({ name: 'image_url', nullable: true })
  imageUrl: string;

  @Column({ type: 'jsonb', nullable: true })
  documents: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  custom_fields: Record<string, any>;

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
