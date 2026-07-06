import api from './client';
import type { InvoiceJobResult, WorkOrder } from '../types';

export const listInvoicableWorkOrders = async (params?: {
  page?: number; limit?: number;
}) => {
  const cleanParams: Record<string, any> = { ...params };
  cleanParams.status = 'completed';
  cleanParams.is_invoiced = 'false';
  cleanParams.is_vendor_validated = 'true';
  const { data } = await api.get('/work-orders', { params: cleanParams });
  return data;
};

export const generateInvoice = async (
  workOrderId: string,
  actor: { actorId: string; actorName: string },
): Promise<InvoiceJobResult> => {
  const { data } = await api.post(`/work-orders/${workOrderId}/generate-invoice`, actor);
  return data;
};

export const pollInvoiceStatus = async (workOrderId: string): Promise<WorkOrder> => {
  const { data } = await api.get(`/work-orders/${workOrderId}`);
  return data;
};
