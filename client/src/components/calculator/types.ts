export type CalcCategory = 'all' | 'scientific' | 'financial' | 'health' | 'math' | 'everyday';

export type CalculatorKey =
  | 'home'
  | 'scientific'
  // Financial
  | 'mortgage'
  | 'loan'
  | 'auto-loan'
  | 'compound-interest'
  | 'retirement'
  | 'salary'
  // Health & Fitness
  | 'bmi'
  | 'calorie'
  | 'body-fat'
  | 'bmr'
  | 'ideal-weight'
  | 'pace'
  // Math & Statistics
  | 'percentage'
  | 'fraction'
  | 'statistics'
  | 'random'
  // Everyday & Conversions
  | 'age'
  | 'date'
  | 'hours'
  | 'tip'
  | 'unit-converter';

export interface CalculatorMeta {
  key: CalculatorKey;
  name: string;
  category: CalcCategory;
  shortDesc: string;
  badge?: string;
  iconName: string;
}

export const ALL_CALCULATORS: CalculatorMeta[] = [
  // Scientific
  {
    key: 'scientific',
    name: 'Scientific & Basic Calculator',
    category: 'scientific',
    shortDesc: 'Evaluate trigonometric, logarithmic, exponential, root, and parenthesized expressions with DEG/RAD switching and history.',
    badge: 'Popular',
    iconName: 'Calculator',
  },
  // Financial
  {
    key: 'mortgage',
    name: 'Mortgage Calculator',
    category: 'financial',
    shortDesc: 'Compute monthly Principal & Interest (P&I), estimated taxes and insurance, and a full year-by-year amortization schedule.',
    badge: 'Finance',
    iconName: 'DollarSign',
  },
  {
    key: 'loan',
    name: 'Loan Calculator',
    category: 'financial',
    shortDesc: 'Calculate fixed-rate monthly EMI payments, cumulative interest cost, and reducing-balance payoff schedules.',
    badge: 'Finance',
    iconName: 'DollarSign',
  },
  {
    key: 'auto-loan',
    name: 'Auto Loan Calculator',
    category: 'financial',
    shortDesc: 'Model vehicle financing with trade-in sales tax credit, down payment, dealer APR, and term comparisons.',
    badge: 'Finance',
    iconName: 'DollarSign',
  },
  {
    key: 'compound-interest',
    name: 'Compound Interest & Investment',
    category: 'financial',
    shortDesc: 'Project lump-sum and recurring deposit growth across daily, monthly, quarterly, or annual compounding frequencies.',
    badge: 'Growth',
    iconName: 'DollarSign',
  },
  {
    key: 'retirement',
    name: 'Retirement Nest Egg Planner',
    category: 'financial',
    shortDesc: 'Estimate long-term retirement balances using contribution schedules, expected return rates, and inflation adjustments.',
    badge: 'Finance',
    iconName: 'DollarSign',
  },
  {
    key: 'salary',
    name: 'Salary & Hourly Wage Calculator',
    category: 'financial',
    shortDesc: 'Convert compensation figures across hourly, daily, bi-weekly, monthly, and annual pay periods.',
    badge: 'Finance',
    iconName: 'DollarSign',
  },
  // Health & Fitness
  {
    key: 'bmi',
    name: 'BMI Calculator (Body Mass Index)',
    category: 'health',
    shortDesc: 'Compute adult Body Mass Index (ages 20+) in metric or imperial units against WHO and CDC reference brackets.',
    badge: 'Health',
    iconName: 'Scale',
  },
  {
    key: 'calorie',
    name: 'Calorie & TDEE Calculator',
    category: 'health',
    shortDesc: 'Estimate resting BMR, Total Daily Energy Expenditure (TDEE) by activity tier, and educational calorie targets.',
    badge: 'Health',
    iconName: 'Activity',
  },
  {
    key: 'body-fat',
    name: 'Body Fat % (US Navy Method)',
    category: 'health',
    shortDesc: 'Estimate body fat percentage and lean mass using the Hodgdon-Beckett US Navy circumference equations.',
    badge: 'Health',
    iconName: 'HeartPulse',
  },
  {
    key: 'bmr',
    name: 'BMR Calculator (Metabolic Rate)',
    category: 'health',
    shortDesc: 'Calculate Basal Metabolic Rate using the Mifflin-St Jeor (1990) and revised Harris-Benedict predictive equations.',
    badge: 'Health',
    iconName: 'HeartPulse',
  },
  {
    key: 'ideal-weight',
    name: 'Ideal Body Weight Calculator',
    category: 'health',
    shortDesc: 'Compare reference adult weight formulas published by Devine, Robinson, Miller, and Hamwi for educational context.',
    badge: 'Health',
    iconName: 'Scale',
  },
  {
    key: 'pace',
    name: 'Running & Walking Pace Calculator',
    category: 'health',
    shortDesc: 'Compute running and walking pace (min/km and min/mile), distance splits, and projected race finish times.',
    badge: 'Fitness',
    iconName: 'Activity',
  },
  // Math & Statistics
  {
    key: 'percentage',
    name: 'Percentage Calculator',
    category: 'math',
    shortDesc: 'Solve X% of Y, relative percentage change, percentage increase/decrease, and reverse pre-tax/discount base values.',
    badge: 'Math',
    iconName: 'Percent',
  },
  {
    key: 'fraction',
    name: 'Fraction Calculator',
    category: 'math',
    shortDesc: 'Add, subtract, multiply, and divide proper, improper, and mixed fractions with GCD simplification and decimal output.',
    badge: 'Math',
    iconName: 'Hash',
  },
  {
    key: 'statistics',
    name: 'Standard Deviation & Statistics',
    category: 'math',
    shortDesc: 'Compute arithmetic mean, median, variance, and both population (N) and Bessel-corrected sample (N−1) standard deviation.',
    badge: 'Math',
    iconName: 'Hash',
  },
  {
    key: 'random',
    name: 'Random Number Generator',
    category: 'math',
    shortDesc: 'Generate unbiased integers using browser window.crypto.getRandomValues with custom bounds and uniqueness toggles.',
    badge: 'Math',
    iconName: 'Hash',
  },
  // Everyday & Conversions
  {
    key: 'age',
    name: 'Age Calculator & Birthday Countdown',
    category: 'everyday',
    shortDesc: 'Calculate exact elapsed years, months, days, and upcoming birthday intervals accounting for leap years.',
    badge: 'Everyday',
    iconName: 'Calendar',
  },
  {
    key: 'date',
    name: 'Date Difference & Duration',
    category: 'everyday',
    shortDesc: 'Measure exact day, week, and month spans between calendar dates or add and subtract custom date offsets.',
    badge: 'Everyday',
    iconName: 'Calendar',
  },
  {
    key: 'hours',
    name: 'Work Hours & Timecard Calculator',
    category: 'everyday',
    shortDesc: 'Log shift start, end, and unpaid break durations to total decimal work hours and gross wage estimates.',
    badge: 'Everyday',
    iconName: 'Clock',
  },
  {
    key: 'tip',
    name: 'Tip & Bill Splitter',
    category: 'everyday',
    shortDesc: 'Compute tip totals and equal per-person shares across configurable service percentages and group sizes.',
    badge: 'Everyday',
    iconName: 'DollarSign',
  },
  {
    key: 'unit-converter',
    name: 'Universal Unit Converter',
    category: 'everyday',
    shortDesc: 'Convert length, mass, affine temperature scales, area, volume, speed, and SI/IEC digital storage using NIST factors.',
    badge: 'Universal',
    iconName: 'Scale',
  },
];

/**
 * Safely parses and sanitizes user number inputs for calculators:
 * 1. When cleared, returns '' (empty string) instead of 0, so the input becomes empty and displays its placeholder.
 * 2. Strips unwanted leading zeros before digits (e.g. "0120" -> 120, "05" -> 5).
 * 3. Preserves legitimate decimals like "0.5".
 */
export const parseCalcInput = (val: string): number | '' => {
  if (val === '') return '';
  const cleaned = val.replace(/^0+(?=\d)/, '');
  const n = Number(cleaned);
  return isNaN(n) ? '' : n;
};
