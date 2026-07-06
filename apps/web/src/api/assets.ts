import api from './client';
import type { Asset, PaginatedResponse } from '../types';

export const listAssets = async (params?: {
  page?: number; limit?: number; status?: string; category?: string;
  siteId?: string; search?: string;
}): Promise<PaginatedResponse<Asset>> => {
  const { data } = await api.get('/assets', { params });
  return data;
};

export const getAsset = async (id: string): Promise<Asset> => {
  const { data } = await api.get(`/assets/${id}`);
  return data;
};

export const createAsset = async (asset: {
  name: string; description?: string; category: string; siteId: string;
  clientId?: string; parentAssetId?: string;
  manufacturer?: string; model?: string; serialNumber?: string; location?: string;
  installDate?: string; warrantyExpiry?: string;
  purchaseCost?: number; lifeExpectancyYears?: number;
}): Promise<Asset> => {
  const { data } = await api.post('/assets', asset);
  return data;
};

export const updateAsset = async (id: string, asset: Partial<Asset>): Promise<Asset> => {
  const { data } = await api.put(`/assets/${id}`, asset);
  return data;
};

export const getAssetHierarchy = async (id: string): Promise<Asset[]> => {
  const { data } = await api.get(`/assets/${id}/hierarchy`);
  return data;
};
