import api from './client';
import type { AuthResponse, User } from '../types';

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
};

export const register = async (dto: { email: string; password: string; firstName: string; lastName: string; role?: string; tenantId: string }): Promise<AuthResponse> => {
  const { data } = await api.post('/auth/register', dto);
  return data;
};

export const getProfile = async (): Promise<User> => {
  const { data } = await api.get('/auth/profile');
  return data;
};
