import type {
  Language,
  DashboardMode,
  Bilingual,
} from "../../dashboard/dashboardData";

export type {
  Language,
  DashboardMode,
  Bilingual,
};

export type BankruptcyFacts = {
  currentAssets?: number;
  currentLiabilities?: number;
  assets?: number;
  liabilities?: number;
  equity?: number;
  debt?: number;
  cash?: number;
  previousCash?: number;
  operatingCashFlow?: number;
  netProfit?: number;
  retainedEarnings?: number;
  ebit?: number;
  interestExpense?: number;
};

export type BankruptcyUnit =
  | "currency"
  | "ratio"
  | "percent";

export type BankruptcyColor =
  | "teal"
  | "gold"
  | "plum";

export type IndicatorGroup =
  | "liquidity"
  | "solvency"
  | "profitability"
  | "cash-flow"
  | "structure";

export type BankruptcyIndicator = {
  id: string;
  label: Bilingual;
  formula: Bilingual;
  explanation: Bilingual;
  source: Bilingual;
  group: IndicatorGroup;
  color: BankruptcyColor;
  unit: BankruptcyUnit;
  fields: (keyof BankruptcyFacts)[];
  calculate: (facts: BankruptcyFacts) => number | null;
};

export type BankruptcyProps = {
  language: Language;
  facts: BankruptcyFacts;
};

export type ModelDefinition = {
  id: string;
  name: string;
  inputs: Bilingual;
  missing: Bilingual;
  limitations: Bilingual;
};