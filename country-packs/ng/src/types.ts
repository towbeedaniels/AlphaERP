export interface CountryPack {
  code: string;
  name: string;
  currency: string;
  locale: string;
  taxRates: TaxRateConfig[];
  whtMatrix: WHTEntry[];
  payeBrackets: PAYEBracket[];
  statutoryDeductions: StatutoryDeductionConfig[];
  payrollFrequency: 'monthly' | 'biweekly' | 'weekly';
  vatRegistrationThreshold: number;
  fiscalYearStart: string; // MM-DD
}

export interface TaxRateConfig {
  type: TaxType;
  name: string;
  rate: number;
  category: string;
  description: string;
  effectiveFrom: string;
  effectiveTo?: string;
}

export type TaxType =
  | 'vat'
  | 'wht'
  | 'paye'
  | 'pension'
  | 'nsitf'
  | 'itf'
  | 'nhf'
  | 'development_levy'
  | 'cit';

export interface WHTEntry {
  transactionType: string;
  description: string;
  residentIndividual: number;
  residentCorporate: number;
  nonResident: number;
}

export interface PAYEBracket {
  lowerBound: number;
  upperBound: number | null;
  rate: number;
  cumulative?: boolean;
}

export interface StatutoryDeductionConfig {
  type: TaxType;
  name: string;
  rate: number;
  on: 'employee' | 'employer' | 'both';
  maxCap?: number;
  description: string;
}
