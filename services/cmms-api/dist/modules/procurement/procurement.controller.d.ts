import { ProcurementService } from './procurement.service';
export declare class ProcurementController {
    private readonly service;
    constructor(service: ProcurementService);
    createSupplier(tenantId: string, dto: any): Promise<import("../../database/entities/supplier.entity").Supplier>;
    findAllSuppliers(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/supplier.entity").Supplier[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOneSupplier(tenantId: string, id: string): Promise<import("../../database/entities/supplier.entity").Supplier>;
    supplierPerformance(tenantId: string, id: string): Promise<{
        totalOrders: number;
        completedOrders: number;
        onTimeDelivery: number;
        onTimeRate: number;
        totalSpend: number;
    }>;
    createRequisition(tenantId: string, dto: any): Promise<import("../../database/entities/requisition.entity").Requisition>;
    findAllRequisitions(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/requisition.entity").Requisition[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOneRequisition(tenantId: string, id: string): Promise<import("../../database/entities/requisition.entity").Requisition>;
    approveRequisition(tenantId: string, id: string, approvedBy: string): Promise<import("../../database/entities/requisition.entity").Requisition>;
    rejectRequisition(tenantId: string, id: string, reason: string, userId: string): Promise<import("../../database/entities/requisition.entity").Requisition>;
    createPurchaseOrder(tenantId: string, dto: any): Promise<import("../../database/entities/purchase-order.entity").PurchaseOrder>;
    findAllPurchaseOrders(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/purchase-order.entity").PurchaseOrder[];
        total: number;
        page: number;
        limit: number;
    }>;
    findOnePurchaseOrder(tenantId: string, id: string): Promise<import("../../database/entities/purchase-order.entity").PurchaseOrder>;
    approvePO(tenantId: string, id: string, approvedBy: string): Promise<import("../../database/entities/purchase-order.entity").PurchaseOrder>;
    sendPO(tenantId: string, id: string): Promise<import("../../database/entities/purchase-order.entity").PurchaseOrder>;
    createGoodsReceipt(tenantId: string, dto: any): Promise<import("../../database/entities/goods-receipt.entity").GoodsReceipt>;
    findAllGoodsReceipts(tenantId: string, query: any): Promise<{
        data: import("../../database/entities/goods-receipt.entity").GoodsReceipt[];
        total: number;
        page: number;
        limit: number;
    }>;
    threeWayMatch(tenantId: string, poId: string, grId: string, invoiceAmount: number): Promise<{
        matched: boolean;
        issues: string[];
        po: import("../../database/entities/purchase-order.entity").PurchaseOrder;
        gr: import("../../database/entities/goods-receipt.entity").GoodsReceipt;
    }>;
}
