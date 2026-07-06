// Template interface for implementing a Country Pack
// All country packs must implement this interface

export interface TaxRate {
  type: TaxType;
  name: string;
  rate: number;
  category: string;
  description: string;
  effectiveFrom: string;
  effectiveTo?: string;
}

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
}

export interface StatutoryDeduction {
  type: TaxType;
  name: string;
  rate: number;
  on: 'employee' | 'employer' | 'both';
  maxCap?: number;
  description: string;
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

export interface CountryPackExport {
  code: string;
  name: string;
  currency: string;
  locale: string;
  taxRates: TaxRate[];
  whtMatrix: WHTEntry[];
  payeBrackets: PAYEBracket[];
  statutoryDeductions: StatutoryDeduction[];
  payrollFrequency: 'monthly' | 'biweekly' | 'weekly';
  vatRegistrationThreshold: number;
  fiscalYearStart: string;

  // Tax computation functions
  computeVAT(amount: number, category?: string): { tax: number; total: number };
  computeWHT(amount: number, transactionType: string, entityType: 'resident_individual' | 'resident_corporate' | 'non_resident'): { wht: number; net: number };
  computePAYE(grossAnnual: number): { tax: number; net: number; effectiveRate: number };
  computeStatutoryDeductions(grossPay: number): {
    employeeTotal: number;
    employerTotal: number;
    netPay: number;
    breakdown: Record<string, number>;
  };
}
