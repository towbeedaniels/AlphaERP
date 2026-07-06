import { PAYEBracket } from './types';

// NTA 2025 PAYE brackets (effective Jan 1, 2026)
// Consolidated Allowance Relief (CAR) abolished
// New brackets only - no reliefs
export const ngPAYEBrackets2025: PAYEBracket[] = [
  { lowerBound: 0, upperBound: 800_000, rate: 0.00 },
  { lowerBound: 800_001, upperBound: 2_000_000, rate: 0.15 },
  { lowerBound: 2_000_001, upperBound: 5_000_000, rate: 0.25 },
  { lowerBound: 5_000_001, upperBound: 10_000_000, rate: 0.30 },
  { lowerBound: 10_000_001, upperBound: 20_000_000, rate: 0.35 },
  { lowerBound: 20_000_001, upperBound: null, rate: 0.375 },
];

// Pre-NTA 2025 brackets (old system with CRA)
export const ngPAYEBracketsOld: PAYEBracket[] = [
  { lowerBound: 0, upperBound: 300_000, rate: 0.07 },
  { lowerBound: 300_001, upperBound: 600_000, rate: 0.11 },
  { lowerBound: 600_001, upperBound: 1_100_000, rate: 0.15 },
  { lowerBound: 1_100_001, upperBound: 1_600_000, rate: 0.19 },
  { lowerBound: 1_600_001, upperBound: 3_200_000, rate: 0.21 },
  { lowerBound: 3_200_001, upperBound: null, rate: 0.24 },
];
