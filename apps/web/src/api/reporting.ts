import api from './client';
import type { DashboardResponse, TrendDataPoint, PortfolioSummary } from '../types';

export const getDashboard = async (params?: {
  site_id?: string; client_id?: string; from?: string; to?: string;
}): Promise<DashboardResponse> => {
  const { data } = await api.get('/reporting/dashboard', { params });
  return data;
};

export const getTrends = async (params?: {
  site_id?: string; client_id?: string; from?: string; to?: string; group_by?: 'day' | 'week' | 'month';
}): Promise<TrendDataPoint[]> => {
  const { data } = await api.get('/reporting/trends/work-orders', { params });
  return data;
};

export const getPortfolio = async (params?: {
  site_id?: string; client_id?: string;
}): Promise<PortfolioSummary> => {
  const { data } = await api.get('/reporting/portfolio', { params });
  return data;
};
