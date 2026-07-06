import { WHTEntry } from './types';

// Nigeria WHT rates per FIRS guidelines
// Rates vary by: transaction type, resident individual, resident corporate, non-resident
export const ngWHTMatrix: WHTEntry[] = [
  {
    transactionType: 'management',
    description: 'Management services',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'professional',
    description: 'Professional services (consulting, legal, audit, etc)',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'technical',
    description: 'Technical services',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'directors',
    description: 'Directors fees',
    residentIndividual: 0.10,
    residentCorporate: 0.10,
    nonResident: 0.10,
  },
  {
    transactionType: 'royalty',
    description: 'Royalties',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'dividend',
    description: 'Dividends',
    residentIndividual: 0.10,
    residentCorporate: 0.10,
    nonResident: 0.10,
  },
  {
    transactionType: 'interest',
    description: 'Interest',
    residentIndividual: 0.10,
    residentCorporate: 0.10,
    nonResident: 0.10,
  },
  {
    transactionType: 'rent',
    description: 'Rent (building/equipment)',
    residentIndividual: 0.10,
    residentCorporate: 0.10,
    nonResident: 0.15,
  },
  {
    transactionType: 'construction',
    description: 'Construction/contracts',
    residentIndividual: 0.025,
    residentCorporate: 0.025,
    nonResident: 0.05,
  },
  {
    transactionType: 'commission',
    description: 'Commission',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'supply_goods',
    description: 'Supply of goods (CIT registered)',
    residentIndividual: 0.05,
    residentCorporate: 0.00,
    nonResident: 0.00,
  },
  {
    transactionType: 'supply_goods_unregistered',
    description: 'Supply of goods (unregistered for CIT)',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'telecommunication',
    description: 'Telecommunication services',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
  {
    transactionType: 'advertising',
    description: 'Advertising services',
    residentIndividual: 0.05,
    residentCorporate: 0.05,
    nonResident: 0.10,
  },
];
