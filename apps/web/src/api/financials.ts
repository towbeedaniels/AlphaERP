import api from './client';
import type {
  InvoiceListResponse,
  InvoiceListItem,
  InvoiceTransmission,
  TransmissionListResponse,
  TaxRate,
  TaxRatesResponse,
  WHTMatrixResponse,
  PAYEBracketsResponse,
  PAYEComputeResponse,
  StatutoryDeductionsResponse,
  TrialBalanceReport,
  ProfitLossReport,
  BalanceSheetReport,
} from '../types';

// ---------- Invoices (from transmissions table) ----------

export const listFinancialInvoices = async (params?: {
  limit?: number; offset?: number; status?: string; authority?: string;
}): Promise<InvoiceListResponse> => {
  const { data } = await api.get<InvoiceListResponse>('/finance/invoices', { params });
  return data;
};

export const getFinancialInvoice = async (id: string): Promise<InvoiceListItem> => {
  const { data } = await api.get<InvoiceListItem>(`/finance/invoices/${id}`);
  return data;
};

// ---------- FIRS / Tax Authority Transmissions ----------

export const listTransmissions = async (params?: {
  limit?: number; offset?: number; status?: string; authority?: string;
}): Promise<TransmissionListResponse> => {
  const { data } = await api.get<TransmissionListResponse>('/finance/transmissions', { params });
  return data;
};

export const getTransmission = async (id: string): Promise<InvoiceTransmission> => {
  const { data } = await api.get<InvoiceTransmission>(`/finance/transmissions/${id}`);
  return data;
};

export const retryTransmission = async (id: string): Promise<{ transmission: InvoiceTransmission }> => {
  const { data } = await api.post<{ transmission: InvoiceTransmission }>(`/finance/transmissions/${id}/retry`);
  return data;
};

// ---------- Tax Rates & Matrices ----------

export const getTaxRates = async (params?: { countryCode?: string; taxType?: string }): Promise<TaxRate[]> => {
  const { data } = await api.get<TaxRatesResponse>('/finance/taxes/rates', { params });
  return data.rates || [];
};

export const getWHTMatrix = async (countryCode?: string): Promise<WHTMatrixResponse> => {
  const { data } = await api.get<WHTMatrixResponse>('/finance/taxes/wht-matrix', {
    params: countryCode ? { countryCode } : undefined,
  });
  return data;
};

export const getPAYEBrackets = async (countryCode?: string, asOf?: string): Promise<PAYEBracketsResponse> => {
  const params: Record<string, string> = {};
  if (countryCode) params.countryCode = countryCode;
  if (asOf) params.asOf = asOf;
  const { data } = await api.get<PAYEBracketsResponse>('/finance/taxes/paye-brackets', { params });
  return data;
};

export const computePAYE = async (grossPay: number, countryCode?: string): Promise<PAYEComputeResponse> => {
  const { data } = await api.post<PAYEComputeResponse>('/finance/taxes/compute/paye', {
    grossPay: String(grossPay),
    countryCode: countryCode || 'NG',
  });
  return data;
};

export const computeStatutoryDeductions = async (grossPay: number, countryCode?: string): Promise<StatutoryDeductionsResponse> => {
  const { data } = await api.post<StatutoryDeductionsResponse>('/finance/taxes/compute/deductions', {
    grossPay: String(grossPay),
    countryCode: countryCode || 'NG',
  });
  return data;
};

// ---------- Financial Reports ----------

export const getTrialBalance = async (asOf?: string): Promise<TrialBalanceReport> => {
  const params: Record<string, string> = {};
  if (asOf) params.asOf = asOf;
  const { data } = await api.get<TrialBalanceReport>('/finance/reports/trial-balance', { params });
  return data;
};

export const getProfitLoss = async (from?: string, to?: string): Promise<ProfitLossReport> => {
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const { data } = await api.get<ProfitLossReport>('/finance/reports/profit-loss', { params });
  return data;
};

export const getBalanceSheet = async (asOf?: string): Promise<BalanceSheetReport> => {
  const params: Record<string, string> = {};
  if (asOf) params.asOf = asOf;
  const { data } = await api.get<BalanceSheetReport>('/finance/reports/balance-sheet', { params });
  return data;
};
