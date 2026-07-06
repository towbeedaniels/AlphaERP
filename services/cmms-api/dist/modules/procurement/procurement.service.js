"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ProcurementService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcurementService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const supplier_entity_1 = require("../../database/entities/supplier.entity");
const requisition_entity_1 = require("../../database/entities/requisition.entity");
const purchase_order_entity_1 = require("../../database/entities/purchase-order.entity");
const goods_receipt_entity_1 = require("../../database/entities/goods-receipt.entity");
let ProcurementService = ProcurementService_1 = class ProcurementService {
    constructor(supplierRepo, requisitionRepo, poRepo, grRepo) {
        this.supplierRepo = supplierRepo;
        this.requisitionRepo = requisitionRepo;
        this.poRepo = poRepo;
        this.grRepo = grRepo;
        this.logger = new common_1.Logger(ProcurementService_1.name);
    }
    // ========== SUPPLIERS ==========
    async createSupplier(dto) {
        const tenantId = dto.tenantId || '';
        const supplier = this.supplierRepo.create({
            ...dto,
            supplierCode: dto.supplierCode || await this.generateSupplierCode(tenantId),
            status: supplier_entity_1.SupplierStatus.ACTIVE,
        });
        return this.supplierRepo.save(supplier);
    }
    async findAllSuppliers(tenantId, query) {
        const qb = this.supplierRepo.createQueryBuilder('s').where('s.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('s.status = :status', { status: query.status });
        if (query.search) {
            qb.andWhere('(s.name ILIKE :search OR s.supplierCode ILIKE :search OR s.email ILIKE :search)', { search: `%${query.search}%` });
        }
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        qb.orderBy('s.name', 'ASC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOneSupplier(tenantId, id) {
        const s = await this.supplierRepo.findOne({ where: { id, tenantId } });
        if (!s)
            throw new common_1.NotFoundException('Supplier not found');
        return s;
    }
    // ========== REQUISITIONS ==========
    async createRequisition(dto) {
        const items = dto.items || [];
        const totalEstimated = items.reduce((sum, i) => sum + i.estimatedTotal, 0);
        const tenantId = dto.tenantId || '';
        const req = this.requisitionRepo.create({
            ...dto,
            prNumber: await this.generatePRNumber(tenantId),
            status: requisition_entity_1.RequisitionStatus.DRAFT,
            totalEstimated,
        });
        return this.requisitionRepo.save(req);
    }
    async findAllRequisitions(tenantId, query) {
        const qb = this.requisitionRepo.createQueryBuilder('r').where('r.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('r.status = :status', { status: query.status });
        if (query.siteId)
            qb.andWhere('r.siteId = :siteId', { siteId: query.siteId });
        if (query.requestedBy)
            qb.andWhere('r.requestedBy = :requestedBy', { requestedBy: query.requestedBy });
        if (query.fromDate)
            qb.andWhere('r.requestedDate >= :fromDate', { fromDate: query.fromDate });
        if (query.toDate)
            qb.andWhere('r.requestedDate <= :toDate', { toDate: query.toDate });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        qb.orderBy('r.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOneRequisition(tenantId, id) {
        const r = await this.requisitionRepo.findOne({ where: { id, tenantId } });
        if (!r)
            throw new common_1.NotFoundException('Requisition not found');
        return r;
    }
    async approveRequisition(tenantId, id, approvedBy) {
        const req = await this.findOneRequisition(tenantId, id);
        req.status = requisition_entity_1.RequisitionStatus.APPROVED;
        req.approvedBy = approvedBy;
        req.approvedAt = new Date();
        req.updatedBy = approvedBy;
        return this.requisitionRepo.save(req);
    }
    async rejectRequisition(tenantId, id, reason, userId) {
        const req = await this.findOneRequisition(tenantId, id);
        req.status = requisition_entity_1.RequisitionStatus.REJECTED;
        req.rejectionReason = reason;
        req.updatedBy = userId;
        return this.requisitionRepo.save(req);
    }
    // ========== PURCHASE ORDERS ==========
    async createPurchaseOrder(dto) {
        const lines = dto.lineItems || [];
        const subtotal = lines.reduce((s, l) => s + l.totalPrice, 0);
        const taxAmount = lines.reduce((s, l) => s + l.taxAmount, 0);
        const tenantId = dto.tenantId || '';
        const po = this.poRepo.create({
            ...dto,
            poNumber: await this.generatePONumber(tenantId),
            status: purchase_order_entity_1.PurchaseOrderStatus.DRAFT,
            subtotal,
            taxAmount,
            totalAmount: subtotal + taxAmount + (dto.shippingCost || 0) - (dto.discountAmount || 0),
            lineItems: lines.map(l => ({ ...l, receivedQuantity: 0, balanceQuantity: l.quantity })),
        });
        return this.poRepo.save(po);
    }
    async findAllPurchaseOrders(tenantId, query) {
        const qb = this.poRepo.createQueryBuilder('po').where('po.tenantId = :tenantId', { tenantId });
        if (query.status)
            qb.andWhere('po.status = :status', { status: query.status });
        if (query.supplierId)
            qb.andWhere('po.supplierId = :supplierId', { supplierId: query.supplierId });
        if (query.siteId)
            qb.andWhere('po.siteId = :siteId', { siteId: query.siteId });
        if (query.fromDate)
            qb.andWhere('po.orderDate >= :fromDate', { fromDate: query.fromDate });
        if (query.toDate)
            qb.andWhere('po.orderDate <= :toDate', { toDate: query.toDate });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        qb.orderBy('po.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    async findOnePurchaseOrder(tenantId, id) {
        const po = await this.poRepo.findOne({ where: { id, tenantId } });
        if (!po)
            throw new common_1.NotFoundException('Purchase order not found');
        return po;
    }
    async approvePurchaseOrder(tenantId, id, approvedBy) {
        const po = await this.findOnePurchaseOrder(tenantId, id);
        if (po.status !== purchase_order_entity_1.PurchaseOrderStatus.PENDING_APPROVAL) {
            throw new common_1.BadRequestException(`Cannot approve PO in status ${po.status}`);
        }
        po.status = purchase_order_entity_1.PurchaseOrderStatus.APPROVED;
        po.approvedBy = approvedBy;
        po.approvedAt = new Date();
        po.updatedBy = approvedBy;
        return this.poRepo.save(po);
    }
    async sendPurchaseOrder(tenantId, id) {
        const po = await this.findOnePurchaseOrder(tenantId, id);
        po.status = purchase_order_entity_1.PurchaseOrderStatus.SENT;
        return this.poRepo.save(po);
    }
    // ========== GOODS RECEIPTS ==========
    async createGoodsReceipt(dto) {
        const tenantId = dto.tenantId || '';
        const poId = dto.purchaseOrderId || '';
        const po = await this.findOnePurchaseOrder(tenantId, poId);
        if (![purchase_order_entity_1.PurchaseOrderStatus.SENT, purchase_order_entity_1.PurchaseOrderStatus.ACKNOWLEDGED, purchase_order_entity_1.PurchaseOrderStatus.PARTIALLY_RECEIVED].includes(po.status)) {
            throw new common_1.BadRequestException(`Cannot receive goods for PO in status ${po.status}`);
        }
        const items = dto.items || [];
        // Update PO line received quantities
        const poLines = po.lineItems;
        for (const receiptItem of items) {
            const poLine = poLines.find(l => l.lineNumber === receiptItem.purchaseOrderLineNumber);
            if (!poLine)
                throw new common_1.BadRequestException(`PO line ${receiptItem.purchaseOrderLineNumber} not found`);
            poLine.receivedQuantity += receiptItem.quantityAccepted;
            poLine.balanceQuantity = poLine.quantity - poLine.receivedQuantity;
        }
        // Update PO status
        const allReceived = poLines.every(l => l.balanceQuantity <= 0);
        po.status = allReceived ? purchase_order_entity_1.PurchaseOrderStatus.FULLY_RECEIVED : purchase_order_entity_1.PurchaseOrderStatus.PARTIALLY_RECEIVED;
        const gr = this.grRepo.create({
            ...dto,
            grnNumber: await this.generateGRNNumber(tenantId),
            status: goods_receipt_entity_1.GoodsReceiptStatus.COMPLETED,
        });
        await this.poRepo.save(po);
        return this.grRepo.save(gr);
    }
    async findAllGoodsReceipts(tenantId, query) {
        const qb = this.grRepo.createQueryBuilder('gr').where('gr.tenantId = :tenantId', { tenantId });
        if (query.purchaseOrderId)
            qb.andWhere('gr.purchaseOrderId = :purchaseOrderId', { purchaseOrderId: query.purchaseOrderId });
        if (query.supplierId)
            qb.andWhere('gr.supplierId = :supplierId', { supplierId: query.supplierId });
        if (query.fromDate)
            qb.andWhere('gr.receivedDate >= :fromDate', { fromDate: query.fromDate });
        if (query.toDate)
            qb.andWhere('gr.receivedDate <= :toDate', { toDate: query.toDate });
        const page = query.page || 1;
        const limit = Math.min(query.limit || 20, 100);
        qb.orderBy('gr.createdAt', 'DESC').skip((page - 1) * limit).take(limit);
        const [data, total] = await qb.getManyAndCount();
        return { data, total, page, limit };
    }
    // ========== THREE-WAY MATCH ==========
    async threeWayMatch(tenantId, poId, grId, invoiceAmount) {
        const po = await this.findOnePurchaseOrder(tenantId, poId);
        const gr = await this.grRepo.findOne({ where: { id: grId, tenantId } });
        if (!gr)
            throw new common_1.NotFoundException('Goods receipt not found');
        const poLines = po.lineItems;
        const grItems = gr.items;
        const issues = [];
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
            po.status = purchase_order_entity_1.PurchaseOrderStatus.INVOICED;
            await this.poRepo.save(po);
        }
        return { matched, issues, po, gr };
    }
    // ========== SUPPLIER PERFORMANCE ==========
    async getSupplierPerformance(tenantId, supplierId) {
        const pos = await this.poRepo.find({ where: { tenantId, supplierId } });
        const completed = pos.filter(p => p.status === purchase_order_entity_1.PurchaseOrderStatus.FULLY_RECEIVED || p.status === purchase_order_entity_1.PurchaseOrderStatus.CLOSED);
        const onTime = completed.filter(p => p.expectedDeliveryDate && p.createdAt <= p.expectedDeliveryDate);
        return {
            totalOrders: pos.length,
            completedOrders: completed.length,
            onTimeDelivery: onTime.length,
            onTimeRate: completed.length > 0 ? Math.round((onTime.length / completed.length) * 100) : 0,
            totalSpend: completed.reduce((s, p) => s + p.totalAmount, 0),
        };
    }
    async generateSupplierCode(tenantId) {
        const count = await this.supplierRepo.count({ where: { tenantId } });
        return `SUP-${String(count + 1).padStart(4, '0')}`;
    }
    async generatePRNumber(tenantId) {
        const count = await this.requisitionRepo.count({ where: { tenantId } });
        return `PR-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
    }
    async generatePONumber(tenantId) {
        const count = await this.poRepo.count({ where: { tenantId } });
        return `PO-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
    }
    async generateGRNNumber(tenantId) {
        const count = await this.grRepo.count({ where: { tenantId } });
        return `GRN-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
    }
};
exports.ProcurementService = ProcurementService;
exports.ProcurementService = ProcurementService = ProcurementService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(supplier_entity_1.Supplier)),
    __param(1, (0, typeorm_1.InjectRepository)(requisition_entity_1.Requisition)),
    __param(2, (0, typeorm_1.InjectRepository)(purchase_order_entity_1.PurchaseOrder)),
    __param(3, (0, typeorm_1.InjectRepository)(goods_receipt_entity_1.GoodsReceipt)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ProcurementService);
//# sourceMappingURL=procurement.service.js.map