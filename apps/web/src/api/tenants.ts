import api from './client';
import type { Tenant } from '../types';

export const getTenant = async (id: string): Promise<Tenant> => {
  const { data } = await api.get(`/tenants/${id}`);
  return data;
};

export const updateTenant = async (id: string, t: Partial<Tenant>): Promise<Tenant> => {
  const { data } = await api.put(`/tenants/${id}`, t);
  return data;
};
