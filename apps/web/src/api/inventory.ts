import api from './client';
import type { InventoryItem, PaginatedResponse } from '../types';

export const listInventoryItems = async (params?: {
  page?: number; limit?: number; category?: string; siteId?: string;
  search?: string; lowStock?: boolean; isActive?: boolean;
}): Promise<PaginatedResponse<InventoryItem>> => {
  const { data } = await api.get('/inventory', { params });
  return data;
};

export const getInventoryItem = async (id: string): Promise<InventoryItem> => {
  const { data } = await api.get(`/inventory/${id}`);
  return data;
};

export const createInventoryItem = async (item: Partial<InventoryItem>): Promise<InventoryItem> => {
  const { data } = await api.post('/inventory', item);
  return data;
};

export const updateInventoryItem = async (id: string, item: Partial<InventoryItem>): Promise<InventoryItem> => {
  const { data } = await api.put(`/inventory/${id}`, item);
  return data;
};

export const receiveStock = async (id: string, quantity: number, unitCost?: number): Promise<InventoryItem> => {
  const { data } = await api.post(`/inventory/${id}/receive`, { quantity, unit_cost: unitCost });
  return data;
};

export const issueStock = async (id: string, quantity: number): Promise<InventoryItem> => {
  const { data } = await api.post(`/inventory/${id}/issue`, { quantity });
  return data;
};

export const reserveStock = async (id: string, quantity: number): Promise<InventoryItem> => {
  const { data } = await api.post(`/inventory/${id}/reserve`, { quantity });
  return data;
};

export const releaseReserve = async (id: string, quantity: number): Promise<InventoryItem> => {
  const { data } = await api.post(`/inventory/${id}/release-reserve`, { quantity });
  return data;
};

export const checkReorder = async (): Promise<InventoryItem[]> => {
  const { data } = await api.get('/inventory/reorder/check');
  return data;
};
