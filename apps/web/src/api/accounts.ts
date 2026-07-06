import api from './client';
import type { Account, AccountsListResponse, AccountType } from '../types';

export const listAccounts = async (params?: { accountType?: AccountType }): Promise<Account[]> => {
  const { data } = await api.get<AccountsListResponse>('/finance/accounts', { params });
  return data.accounts || [];
};

export const getAccount = async (id: string): Promise<Account> => {
  const { data } = await api.get<Account>(`/finance/accounts/${id}`);
  return data;
};

export const createAccount = async (dto: {
  code: string;
  name: string;
  description?: string;
  account_type: AccountType;
  parent_id?: string | null;
  currency: string;
}): Promise<Account> => {
  const { data } = await api.post<Account>('/finance/accounts', dto);
  return data;
};
