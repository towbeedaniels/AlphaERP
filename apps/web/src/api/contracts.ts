import api from './client';
import type { Contract, PaginatedResponse } from '../types';

export const listContracts = async (params?: {
  page?: number; limit?: number; status?: string; clientId?: string;
  contractType?: string; activeOnly?: boolean; expiringSoon?: number;
}): Promise<PaginatedResponse<Contract>> => {
  const { data } = await api.get('/contracts', { params });
  return data;
};

export const getContract = async (id: string): Promise<Contract> => {
  const { data } = await api.get(`/contracts/${id}`);
  return data;
};

export const createContract = async (c: Partial<Contract>): Promise<Contract> => {
  const { data } = await api.post('/contracts', c);
  return data;
};

export const updateContract = async (id: string, c: Partial<Contract>): Promise<Contract> => {
  const { data } = await api.put(`/contracts/${id}`, c);
  return data;
};

export const activateContract = async (id: string): Promise<Contract> => {
  const { data } = await api.post(`/contracts/${id}/activate`, {});
  return data;
};

export const suspendContract = async (id: string, reason?: string): Promise<Contract> => {
  const { data } = await api.post(`/contracts/${id}/suspend`, { reason: reason || '' });
  return data;
};

export const terminateContract = async (id: string, reason: string): Promise<Contract> => {
  const { data } = await api.post(`/contracts/${id}/terminate`, { reason });
  return data;
};

export const updateMilestone = async (id: string, milestoneName: string, status: string): Promise<Contract> => {
  const { data } = await api.post(`/contracts/${id}/milestones/${encodeURIComponent(milestoneName)}/status`, { status });
  return data;
};
