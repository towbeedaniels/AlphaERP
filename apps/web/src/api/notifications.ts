import api from './client';
import type { Notification, PaginatedResponse } from '../types';

export const listNotifications = async (params?: {
  page?: number; limit?: number; status?: string; event?: string; unreadOnly?: boolean;
}): Promise<PaginatedResponse<Notification> & { unread: number }> => {
  const { data } = await api.get('/notifications', { params });
  return data;
};

export const getUnreadCount = async (): Promise<number> => {
  const { data } = await api.get('/notifications/unread-count');
  return data;
};

export const markRead = async (id: string): Promise<void> => {
  await api.post(`/notifications/${id}/read`);
};

export const markAllRead = async (): Promise<void> => {
  await api.post('/notifications/read-all');
};
