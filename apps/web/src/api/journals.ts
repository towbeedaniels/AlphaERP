import api from './client';
import type { JournalEntry, JournalListResponse } from '../types';

export interface ListJournalEntriesParams {
  page?: number;
  limit?: number;
  source?: string;
  status?: string;
  from?: string;
  to?: string;
}

export const listJournalEntries = async (params?: ListJournalEntriesParams): Promise<JournalListResponse> => {
  const { data } = await api.get<JournalListResponse>('/finance/journals', { params });
  return data;
};

export const getJournalEntry = async (id: string): Promise<JournalEntry> => {
  const { data } = await api.get<JournalEntry>(`/finance/journals/${id}`);
  return data;
};

export const reverseJournalEntry = async (id: string, reason: string): Promise<JournalEntry> => {
  const { data } = await api.post<JournalEntry>(`/finance/journals/${id}/reverse`, { reason });
  return data;
};
