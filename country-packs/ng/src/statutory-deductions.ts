import { StatutoryDeductionConfig } from './types';

export const ngStatutoryDeductions: StatutoryDeductionConfig[] = [
  {
    type: 'pension',
    name: 'Pension (Employee)',
    rate: 0.10,
    on: 'employee',
    description: 'Employee pension contribution - 10% of gross',
  },
  {
    type: 'pension',
    name: 'Pension (Employer)',
    rate: 0.08,
    on: 'employer',
    description: 'Employer pension contribution - 8% of gross',
  },
  {
    type: 'nsitf',
    name: 'NSITF',
    rate: 0.01,
    on: 'employer',
    description: 'Nigeria Social Insurance Trust Fund - 1%',
  },
  {
    type: 'itf',
    name: 'ITF',
    rate: 0.01,
    on: 'employer',
    description: 'Industrial Training Fund - 1%',
  },
  {
    type: 'nhf',
    name: 'NHF',
    rate: 0.025,
    on: 'employer',
    description: 'National Housing Fund - 2.5%',
  },
  {
    type: 'development_levy',
    name: 'Development Levy',
    rate: 0.04,
    on: 'employer',
    description: 'Development Levy - 4% (NTA 2025)',
  },
];
