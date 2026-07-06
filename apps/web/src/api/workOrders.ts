import api from './client';
import type { WorkOrder, PaginatedResponse, InvoiceJobResult } from '../types';

export const listWorkOrders = async (params?: {
  page?: number; limit?: number; status?: string; priority?: string;
  siteId?: string; assetId?: string; assignedTo?: string; type?: string;
  fromDate?: string; toDate?: string;
  isInvoiced?: boolean; isVendorValidated?: boolean;
}): Promise<PaginatedResponse<WorkOrder>> => {
  const cleanParams: Record<string, any> = { ...params };
  if (params?.isInvoiced !== undefined) cleanParams.is_invoiced = String(params.isInvoiced);
  if (params?.isVendorValidated !== undefined) cleanParams.is_vendor_validated = String(params.isVendorValidated);
  const { data } = await api.get('/work-orders', { params: cleanParams });
  return data;
};

export const listInvoicableWorkOrders = async (params?: {
  page?: number; limit?: number;
}): Promise<PaginatedResponse<WorkOrder>> => {
  return listWorkOrders({ ...params, status: 'completed', isInvoiced: false, isVendorValidated: true });
};

export const listProcurementQueue = async (params?: {
  page?: number; limit?: number;
}): Promise<PaginatedResponse<WorkOrder>> => {
  return listWorkOrders({ ...params, status: 'completed', isInvoiced: false, isVendorValidated: false });
};

export const getWorkOrder = async (id: string): Promise<WorkOrder> => {
  const { data } = await api.get(`/work-orders/${id}`);
  return data;
};

export const createWorkOrder = async (wo: {
  title: string; description?: string; type?: string; priority?: string;
  assetId?: string; siteId?: string; clientId?: string; contractId?: string;
  assignedTo?: string; scheduledStart?: string; scheduledEnd?: string;
  estimatedHours?: number;
}): Promise<WorkOrder> => {
  const { data } = await api.post('/work-orders', wo);
  return data;
};

export const updateWorkOrder = async (id: string, wo: Partial<WorkOrder>): Promise<WorkOrder> => {
  const { data } = await api.put(`/work-orders/${id}`, wo);
  return data;
};

export const assignWorkOrder = async (id: string, assignedTo: string): Promise<WorkOrder> => {
  const { data } = await api.post(`/work-orders/${id}/assign`, { assigned_to: assignedTo });
  return data;
};

export const startWorkOrder = async (id: string): Promise<WorkOrder> => {
  const { data } = await api.post(`/work-orders/${id}/start`, {});
  return data;
};

export const completeWorkOrder = async (id: string, dto?: {
  resolutionNotes?: string; actualLaborHours?: number; laborCost?: number;
  partsCost?: number; subconCost?: number; causeCategory?: string; failureCode?: string;
  downtimeMinutes?: number;
}): Promise<WorkOrder> => {
  const { data } = await api.post(`/work-orders/${id}/complete`, dto || {});
  return data;
};

export const approveWorkOrder = async (id: string): Promise<WorkOrder> => {
  const { data } = await api.post(`/work-orders/${id}/approve`, {});
  return data;
};

export const cancelWorkOrder = async (id: string, reason?: string): Promise<WorkOrder> => {
  const { data } = await api.post(`/work-orders/${id}/cancel`, { reason: reason || '' });
  return data;
};
