import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index,
} from 'typeorm';

export enum GoodsReceiptStatus {
  DRAFT = 'draft',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
}

@Entity('goods_receipts')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'purchaseOrderId'])
export class GoodsReceipt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'tenant_id' })
  @Index()
  tenantId: string;

  @Column({ name: 'grn_number', length: 50 })
  grnNumber: string;

  @Column({ name: 'purchase_order_id' })
  purchaseOrderId: string;

  @Column({ name: 'supplier_id' })
  supplierId: string;

  @Column({ name: 'site_id' })
  siteId: string;

  @Column({ name: 'received_date', type: 'date' })
  receivedDate: Date;

  @Column({ type: 'enum', enum: GoodsReceiptStatus, default: GoodsReceiptStatus.COMPLETED })
  status: GoodsReceiptStatus;

  @Column({ name: 'receipt_note', type: 'text', nullable: true })
  receiptNote: string;

  @Column({ name: 'delivery_note_ref', length: 100, nullable: true })
  deliveryNoteRef: string;

  @Column({ name: 'received_by' })
  receivedBy: string;

  @Column({ name: 'inspected_by', nullable: true })
  inspectedBy: string;

  @Column({ name: 'inspection_notes', type: 'text', nullable: true })
  inspectionNotes: string;

  @Column({ name: 'inspection_passed', nullable: true })
  inspectionPassed: boolean;

  @Column({ type: 'jsonb', nullable: true })
  items: GoodsReceiptItem[];

  @Column({ name: 'created_by' })
  createdBy: string;

  @Column({ name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

export interface GoodsReceiptItem {
  lineNumber: number;
  purchaseOrderLineNumber: number;
  description: string;
  itemCode?: string;
  quantityOrdered: number;
  quantityReceived: number;
  quantityAccepted: number;
  quantityRejected: number;
  rejectionReason?: string;
  unit: string;
  inventoryItemId?: string;
  batchNumber?: string;
  expiryDate?: Date;
}
