import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum InventoryCategory {
  CONSUMABLE = 'consumable',
  SPARE_PART = 'spare_part',
  TOOL = 'tool',
  RAW_MATERIAL = 'raw_material',
  STOCK = 'stock',
}

@Entity('inventory_items')
@Index(['tenantId', 'category'])
@Index(['tenantId', 'siteId'])
@Index(['tenantId', 'itemCode'], { unique: true })
export class InventoryItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'item_code', length: 50 })
  itemCode: string;

  @Column({ length: 200 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'enum', enum: InventoryCategory, default: InventoryCategory.CONSUMABLE })
  category: InventoryCategory;

  @Column({ name: 'site_id' })
  siteId: string;

  @Column({ name: 'unit', length: 20 })
  unit: string;

  @Column({ name: 'unit_price', type: 'decimal', precision: 20, scale: 2, default: 0 })
  unitPrice: number;

  @Column({ name: 'weighted_average_cost', type: 'decimal', precision: 20, scale: 2, default: 0 })
  weightedAverageCost: number;

  @Column({ name: 'last_purchase_price', type: 'decimal', precision: 20, scale: 2, default: 0 })
  lastPurchasePrice: number;

  @Column({ name: 'current_stock', type: 'decimal', precision: 20, scale: 2, default: 0 })
  currentStock: number;

  @Column({ name: 'reserved_stock', type: 'decimal', precision: 20, scale: 2, default: 0 })
  reservedStock: number;

  @Column({ name: 'available_stock', type: 'decimal', precision: 20, scale: 2, default: 0 })
  availableStock: number;

  @Column({ name: 'reorder_point', type: 'decimal', precision: 20, scale: 2, default: 0 })
  reorderPoint: number;

  @Column({ name: 'reorder_quantity', type: 'decimal', precision: 20, scale: 2, default: 0 })
  reorderQuantity: number;

  @Column({ name: 'max_stock_level', type: 'decimal', precision: 20, scale: 2, default: 0 })
  maxStockLevel: number;

  @Column({ name: 'lead_time_days', type: 'int', default: 0 })
  leadTimeDays: number;

  @Column({ name: 'is_stockable', default: true })
  isStockable: boolean;

  @Column({ name: 'expiry_tracking', default: false })
  expiryTracking: boolean;

  @Column({ name: 'batch_tracking', default: false })
  batchTracking: boolean;

  @Column({ name: 'preferred_supplier_id', nullable: true })
  preferredSupplierId: string;

  @Column({ type: 'jsonb', nullable: true })
  alternateSuppliers: string[];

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
