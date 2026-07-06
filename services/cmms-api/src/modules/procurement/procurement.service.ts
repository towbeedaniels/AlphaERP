import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier, SupplierStatus } from '../../database/entities/supplier.entity';
import { Requisition, RequisitionStatus, RequisitionItem } from '../../database/entities/requisition.entity';
import { PurchaseOrder, PurchaseOrderStatus, PurchaseOrderLine } from '../../database/entities/purchase-order.entity';
import { GoodsReceipt, GoodsReceiptStatus, GoodsReceiptItem } from '../../database/entities/goods-receipt.entity';

@Injectable()
export class ProcurementService {
  private readonly logger = new Logger(ProcurementService.name);

  constructor(
    @InjectRepository(Supplier)
    private supplierRepo: Repository<Supplier>,
    @InjectRepository(Requisition)
    private requisitionRepo: Repository<Requisition>,
    @InjectRepository(PurchaseOrder)
    private poRepo: Repository<PurchaseOrder>,
    @InjectRepository(GoodsReceipt)
    private grRepo: Repository<GoodsReceipt>,
  ) {}

  // ========== SUPPLIERS ==========

  async createSupplier(dto: Partial<Supplier>): Promise<Supplier> {
    const tenantId = dto.tenantId || '';
    const supplier = this.supplierRepo.create({
      ...dto,
      supplierCode: dto.supplierCode || await this.generateSupplierCode(tenantId),
      status: SupplierStatus.ACTIVE,
    });
    return this.supplierRepo.save(supplier);
  }

  async findAllSuppliers(tenantId: string, query: { status?: string; search?: string; page?: number; limit?: number }) {
    const qb = this.supplierRepo.createQueryBuilder('s').where('s.tenantId = :tenantId', { tenantId });
    if (query.status) qb.andWhere('s.status = :status', { status: query.status });
    if (query.search) {
      qb.andWhere('(s.name ILIKE :search OR s.supplierCode ILIKE :search OR s.email ILIKE :search)',
        { search: `%${query.search}%` });
    }
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('s.name', 'ASC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOneSupplier(tenantId: string, id: string): Promise<Supplier> {
    const s = await this.supplierRepo.findOne({ where: { id, tenantId } });
    if (!s) throw new NotFoundException('Supplier not found');
    return s;
  }

  // ========== REQUISITIONS ==========

  async createRequisition(dto: Partial<Requisition>): Promise<Requisition> {
    const items = (dto.items as RequisitionItem[]) || [];
    const totalEstimated = items.reduce((sum, i) => sum + i.estimatedTotal, 0);
    const tenantId = dto.tenantId || '';
    const req = this.requisitionRepo.create({
      ...dto,
      prNumber: await this.generatePRNumber(tenantId),
      status: RequisitionStatus.DRAFT,
      totalEstimated,
    });
    return this.requisitionRepo.save(req);
  }

  async findAllRequisitions(tenantId: string, query: {
    status?: RequisitionStatus; siteId?: string; requestedBy?: string;
    fromDate?: Date; toDate?: Date; page?: number; limit?: number;
  }) {
    const qb = this.requisitionRepo.createQueryBuilder('r').where('r.tenantId = :tenantId', { tenantId });
    if (query.status) qb.andWhere('r.status = :status', { status: query.status });
    if (query.siteId) qb.andWhere('r.siteId = :siteId', { siteId: query.siteId });
    if (query.requestedBy) qb.andWhere('r.requestedBy = :requestedBy', { requestedBy: query.requestedBy });
    if (query.fromDate) qb.andWhere('r.requestedDate >= :fromDate', { fromDate: query.fromDate });
    if (query.toDate) qb.andWhere('r.requestedDate <= :toDate', { toDate: query.toDate });
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('r.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOneRequisition(tenantId: string, id: string): Promise<Requisition> {
    const r = await this.requisitionRepo.findOne({ where: { id, tenantId } });
    if (!r) throw new NotFoundException('Requisition not found');
    return r;
  }

  async approveRequisition(tenantId: string, id: string, approvedBy: string): Promise<Requisition> {
    const req = await this.findOneRequisition(tenantId, id);
    req.status = RequisitionStatus.APPROVED;
    req.approvedBy = approvedBy;
    req.approvedAt = new Date();
    req.updatedBy = approvedBy;
    return this.requisitionRepo.save(req);
  }

  async rejectRequisition(tenantId: string, id: string, reason: string, userId: string): Promise<Requisition> {
    const req = await this.findOneRequisition(tenantId, id);
    req.status = RequisitionStatus.REJECTED;
    req.rejectionReason = reason;
    req.updatedBy = userId;
    return this.requisitionRepo.save(req);
  }

  // ========== PURCHASE ORDERS ==========

  async createPurchaseOrder(dto: Partial<PurchaseOrder>): Promise<PurchaseOrder> {
    const lines = (dto.lineItems as PurchaseOrderLine[]) || [];
    const subtotal = lines.reduce((s, l) => s + l.totalPrice, 0);
    const taxAmount = lines.reduce((s, l) => s + l.taxAmount, 0);
    const tenantId = dto.tenantId || '';
    const po = this.poRepo.create({
      ...dto,
      poNumber: await this.generatePONumber(tenantId),
      status: PurchaseOrderStatus.DRAFT,
      subtotal,
      taxAmount,
      totalAmount: subtotal + taxAmount + (dto.shippingCost || 0) - (dto.discountAmount || 0),
      lineItems: lines.map(l => ({ ...l, receivedQuantity: 0, balanceQuantity: l.quantity })),
    });
    return this.poRepo.save(po);
  }

  async findAllPurchaseOrders(tenantId: string, query: {
    status?: PurchaseOrderStatus; supplierId?: string; siteId?: string;
    fromDate?: Date; toDate?: Date; page?: number; limit?: number;
  }) {
    const qb = this.poRepo.createQueryBuilder('po').where('po.tenantId = :tenantId', { tenantId });
    if (query.status) qb.andWhere('po.status = :status', { status: query.status });
    if (query.supplierId) qb.andWhere('po.supplierId = :supplierId', { supplierId: query.supplierId });
    if (query.siteId) qb.andWhere('po.siteId = :siteId', { siteId: query.siteId });
    if (query.fromDate) qb.andWhere('po.orderDate >= :fromDate', { fromDate: query.fromDate });
    if (query.toDate) qb.andWhere('po.orderDate <= :toDate', { toDate: query.toDate });
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('po.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  async findOnePurchaseOrder(tenantId: string, id: string): Promise<PurchaseOrder> {
    const po = await this.poRepo.findOne({ where: { id, tenantId } });
    if (!po) throw new NotFoundException('Purchase order not found');
    return po;
  }

  async approvePurchaseOrder(tenantId: string, id: string, approvedBy: string): Promise<PurchaseOrder> {
    const po = await this.findOnePurchaseOrder(tenantId, id);
    if (po.status !== PurchaseOrderStatus.PENDING_APPROVAL) {
      throw new BadRequestException(`Cannot approve PO in status ${po.status}`);
    }
    po.status = PurchaseOrderStatus.APPROVED;
    po.approvedBy = approvedBy;
    po.approvedAt = new Date();
    po.updatedBy = approvedBy;
    return this.poRepo.save(po);
  }

  async sendPurchaseOrder(tenantId: string, id: string): Promise<PurchaseOrder> {
    const po = await this.findOnePurchaseOrder(tenantId, id);
    po.status = PurchaseOrderStatus.SENT;
    return this.poRepo.save(po);
  }

  // ========== GOODS RECEIPTS ==========

  async createGoodsReceipt(dto: Partial<GoodsReceipt>): Promise<GoodsReceipt> {
    const tenantId = dto.tenantId || '';
    const poId = dto.purchaseOrderId || '';
    const po = await this.findOnePurchaseOrder(tenantId, poId);
    if (![PurchaseOrderStatus.SENT, PurchaseOrderStatus.ACKNOWLEDGED, PurchaseOrderStatus.PARTIALLY_RECEIVED].includes(po.status)) {
      throw new BadRequestException(`Cannot receive goods for PO in status ${po.status}`);
    }

    const items = (dto.items as GoodsReceiptItem[]) || [];

    // Update PO line received quantities
    const poLines = po.lineItems as PurchaseOrderLine[];
    for (const receiptItem of items) {
      const poLine = poLines.find(l => l.lineNumber === receiptItem.purchaseOrderLineNumber);
      if (!poLine) throw new BadRequestException(`PO line ${receiptItem.purchaseOrderLineNumber} not found`);
      poLine.receivedQuantity += receiptItem.quantityAccepted;
      poLine.balanceQuantity = poLine.quantity - poLine.receivedQuantity;
    }

    // Update PO status
    const allReceived = poLines.every(l => l.balanceQuantity <= 0);
    po.status = allReceived ? PurchaseOrderStatus.FULLY_RECEIVED : PurchaseOrderStatus.PARTIALLY_RECEIVED;

    const gr = this.grRepo.create({
      ...dto,
      grnNumber: await this.generateGRNNumber(tenantId),
      status: GoodsReceiptStatus.COMPLETED,
    });

    await this.poRepo.save(po);
    return this.grRepo.save(gr);
  }

  async findAllGoodsReceipts(tenantId: string, query: {
    purchaseOrderId?: string; supplierId?: string;
    fromDate?: Date; toDate?: Date; page?: number; limit?: number;
  }) {
    const qb = this.grRepo.createQueryBuilder('gr').where('gr.tenantId = :tenantId', { tenantId });
    if (query.purchaseOrderId) qb.andWhere('gr.purchaseOrderId = :purchaseOrderId', { purchaseOrderId: query.purchaseOrderId });
    if (query.supplierId) qb.andWhere('gr.supplierId = :supplierId', { supplierId: query.supplierId });
    if (query.fromDate) qb.andWhere('gr.receivedDate >= :fromDate', { fromDate: query.fromDate });
    if (query.toDate) qb.andWhere('gr.receivedDate <= :toDate', { toDate: query.toDate });
    const page = query.page || 1;
    const limit = Math.min(query.limit || 20, 100);
    qb.orderBy('gr.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit };
  }

  // ========== THREE-WAY MATCH ==========

  async threeWayMatch(tenantId: string, poId: string, grId: string, invoiceAmount: number) {
    const po = await this.findOnePurchaseOrder(tenantId, poId);
    const gr = await this.grRepo.findOne({ where: { id: grId, tenantId } });
    if (!gr) throw new NotFoundException('Goods receipt not found');

    const poLines = po.lineItems as PurchaseOrderLine[];
    const grItems = gr.items as GoodsReceiptItem[];

    const issues: string[] = [];

    // Match 1: PO vs GR
    for (const grItem of grItems) {
      const poLine = poLines.find(l => l.lineNumber === grItem.purchaseOrderLineNumber);
      if (!poLine) {
        issues.push(`GR item line ${grItem.lineNumber}: no matching PO line`);
        continue;
      }
      if (grItem.quantityAccepted > poLine.quantity) {
        issues.push(`GR item ${grItem.description}: received ${grItem.quantityAccepted} > ordered ${poLine.quantity}`);
      }
    }

    // Match 2: PO vs Invoice
    if (Math.abs(po.totalAmount - invoiceAmount) > 0.01) {
      issues.push(`Invoice amount ${invoiceAmount} differs from PO total ${po.totalAmount}`);
    }

    const matched = issues.length === 0;
    if (matched) {
      po.status = PurchaseOrderStatus.INVOICED;
      await this.poRepo.save(po);
    }

    return { matched, issues, po, gr };
  }

  // ========== SUPPLIER PERFORMANCE ==========

  async getSupplierPerformance(tenantId: string, supplierId: string) {
    const pos = await this.poRepo.find({ where: { tenantId, supplierId } });
    const completed = pos.filter(p => p.status === PurchaseOrderStatus.FULLY_RECEIVED || p.status === PurchaseOrderStatus.CLOSED);
    const onTime = completed.filter(p => p.expectedDeliveryDate && p.createdAt <= p.expectedDeliveryDate);

    return {
      totalOrders: pos.length,
      completedOrders: completed.length,
      onTimeDelivery: onTime.length,
      onTimeRate: completed.length > 0 ? Math.round((onTime.length / completed.length) * 100) : 0,
      totalSpend: completed.reduce((s, p) => s + p.totalAmount, 0),
    };
  }

  private async generateSupplierCode(tenantId: string): Promise<string> {
    const count = await this.supplierRepo.count({ where: { tenantId } });
    return `SUP-${String(count + 1).padStart(4, '0')}`;
  }

  private async generatePRNumber(tenantId: string): Promise<string> {
    const count = await this.requisitionRepo.count({ where: { tenantId } });
    return `PR-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
  }

  private async generatePONumber(tenantId: string): Promise<string> {
    const count = await this.poRepo.count({ where: { tenantId } });
    return `PO-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
  }

  private async generateGRNNumber(tenantId: string): Promise<string> {
    const count = await this.grRepo.count({ where: { tenantId } });
    return `GRN-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
  }
}
