import api from './client';
import type {
  WorkOrder, PaginatedResponse,
  Supplier, SupplierPerformance,
  Requisition, PurchaseOrder, GoodsReceipt,
} from '../types';

export const listSuppliers = async (params?: {
  page?: number; limit?: number; search?: string;
}): Promise<PaginatedResponse<Supplier>> => {
  const { data } = await api.get('/procurement/suppliers', { params });
  return data;
};

export const getSupplier = async (id: string): Promise<Supplier> => {
  const { data } = await api.get(`/procurement/suppliers/${id}`);
  return data;
};

export const createSupplier = async (supplier: Partial<Supplier>): Promise<Supplier> => {
  const { data } = await api.post('/procurement/suppliers', supplier);
  return data;
};

export const getSupplierPerformance = async (id: string): Promise<SupplierPerformance> => {
  const { data } = await api.get(`/procurement/suppliers/${id}/performance`);
  return data;
};

export const listRequisitions = async (params?: {
  page?: number; limit?: number; status?: string;
}): Promise<PaginatedResponse<Requisition>> => {
  const { data } = await api.get('/procurement/requisitions', { params });
  return data;
};

export const getRequisition = async (id: string): Promise<Requisition> => {
  const { data } = await api.get(`/procurement/requisitions/${id}`);
  return data;
};

export const createRequisition = async (req: Partial<Requisition>): Promise<Requisition> => {
  const { data } = await api.post('/procurement/requisitions', req);
  return data;
};

export const approveRequisition = async (id: string): Promise<Requisition> => {
  const { data } = await api.post(`/procurement/requisitions/${id}/approve`, {});
  return data;
};

export const rejectRequisition = async (id: string, reason: string): Promise<Requisition> => {
  const { data } = await api.post(`/procurement/requisitions/${id}/reject`, { reason });
  return data;
};

export const listPurchaseOrders = async (params?: {
  page?: number; limit?: number; status?: string;
}): Promise<PaginatedResponse<PurchaseOrder>> => {
  const { data } = await api.get('/procurement/purchase-orders', { params });
  return data;
};

export const getPurchaseOrder = async (id: string): Promise<PurchaseOrder> => {
  const { data } = await api.get(`/procurement/purchase-orders/${id}`);
  return data;
};

export const createPurchaseOrder = async (po: Partial<PurchaseOrder>): Promise<PurchaseOrder> => {
  const { data } = await api.post('/procurement/purchase-orders', po);
  return data;
};

export const approvePurchaseOrder = async (id: string): Promise<PurchaseOrder> => {
  const { data } = await api.post(`/procurement/purchase-orders/${id}/approve`, {});
  return data;
};

export const sendPurchaseOrder = async (id: string): Promise<PurchaseOrder> => {
  const { data } = await api.post(`/procurement/purchase-orders/${id}/send`, {});
  return data;
};

export const listGoodsReceipts = async (params?: {
  page?: number; limit?: number;
}): Promise<PaginatedResponse<GoodsReceipt>> => {
  const { data } = await api.get('/procurement/goods-receipts', { params });
  return data;
};

export const createGoodsReceipt = async (gr: Partial<GoodsReceipt>): Promise<GoodsReceipt> => {
  const { data } = await api.post('/procurement/goods-receipts', gr);
  return data;
};

export const performThreeWayMatch = async (payload: {
  purchaseOrderId: string; goodsReceiptId: string; invoiceAmount: number;
}): Promise<{ match: boolean; discrepancies?: string[] }> => {
  const { data } = await api.post('/procurement/three-way-match', payload);
  return data;
};

export const listProcurementQueue = async (params?: {
  page?: number; limit?: number;
}) => {
  const cleanParams: Record<string, any> = { ...params };
  cleanParams.status = 'completed';
  cleanParams.is_invoiced = 'false';
  cleanParams.is_vendor_validated = 'false';
  const { data } = await api.get('/work-orders', { params: cleanParams });
  return data;
};

export const validateVendor = async (
  workOrderId: string,
  actor: { validatedBy: string; actorName: string },
): Promise<WorkOrder> => {
  const { data } = await api.post(`/work-orders/${workOrderId}/validate-vendor`, actor);
  return data;
};
