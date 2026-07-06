import { Repository } from 'typeorm';
import { Supplier } from '../../database/entities/supplier.entity';
import { Requisition, RequisitionStatus } from '../../database/entities/requisition.entity';
import { PurchaseOrder, PurchaseOrderStatus } from '../../database/entities/purchase-order.entity';
import { GoodsReceipt } from '../../database/entities/goods-receipt.entity';
export declare class ProcurementService {
    private supplierRepo;
    private requisitionRepo;
    private poRepo;
    private grRepo;
    private readonly logger;
    constructor(supplierRepo: Repository<Supplier>, requisitionRepo: Repository<Requisition>, poRepo: Repository<PurchaseOrder>, grRepo: Repository<GoodsReceipt>);
    createSupplier(dto: Partial<Supplier>): Promise<Supplier>;
    findAllSuppliers(tenantId: string, query: {
        status?: string;
        search?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Supplier[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOneSupplier(tenantId: string, id: string): Promise<Supplier>;
    createRequisition(dto: Partial<Requisition>): Promise<Requisition>;
    findAllRequisitions(tenantId: string, query: {
        status?: RequisitionStatus;
        siteId?: string;
        requestedBy?: string;
        fromDate?: Date;
        toDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Requisition[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOneRequisition(tenantId: string, id: string): Promise<Requisition>;
    approveRequisition(tenantId: string, id: string, approvedBy: string): Promise<Requisition>;
    rejectRequisition(tenantId: string, id: string, reason: string, userId: string): Promise<Requisition>;
    createPurchaseOrder(dto: Partial<PurchaseOrder>): Promise<PurchaseOrder>;
    findAllPurchaseOrders(tenantId: string, query: {
        status?: PurchaseOrderStatus;
        supplierId?: string;
        siteId?: string;
        fromDate?: Date;
        toDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
        data: PurchaseOrder[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOnePurchaseOrder(tenantId: string, id: string): Promise<PurchaseOrder>;
    approvePurchaseOrder(tenantId: string, id: string, approvedBy: string): Promise<PurchaseOrder>;
    sendPurchaseOrder(tenantId: string, id: string): Promise<PurchaseOrder>;
    createGoodsReceipt(dto: Partial<GoodsReceipt>): Promise<GoodsReceipt>;
    findAllGoodsReceipts(tenantId: string, query: {
        purchaseOrderId?: string;
        supplierId?: string;
        fromDate?: Date;
        toDate?: Date;
        page?: number;
        limit?: number;
    }): Promise<{
        data: GoodsReceipt[];
        total: number;
        page: number;
        limit: number;
    }>;
    threeWayMatch(tenantId: string, poId: string, grId: string, invoiceAmount: number): Promise<{
        matched: boolean;
        issues: string[];
        po: PurchaseOrder;
        gr: GoodsReceipt;
    }>;
    getSupplierPerformance(tenantId: string, supplierId: string): Promise<{
        totalOrders: number;
        completedOrders: number;
        onTimeDelivery: number;
        onTimeRate: number;
        totalSpend: number;
    }>;
    private generateSupplierCode;
    private generatePRNumber;
    private generatePONumber;
    private generateGRNNumber;
}
