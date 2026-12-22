export type HistoryMode = "empty" | "partial" | "full";
export type HistoryTab = "overview" | "performance" | "position" | "cashflow" | "risk" | "compare";
export type Comparison = "previous" | "year" | "custom";
export type MetricKey =
  | "revenue" | "expenses" | "grossProfit" | "operatingProfit" | "netProfit" | "operatingCashFlow"
  | "assets" | "liabilities" | "equity" | "cash" | "workingCapital" | "debt"
  | "currentRatio" | "debtEquity" | "netMargin" | "cashMargin"
  | "investingCashFlow" | "financingCashFlow" | "cashMovement" | "freeCashFlow";
export type Unit = "money" | "ratio" | "percent";
export type HistoryRow = { year: number } & Record<MetricKey, number | null>;
export type HistoryFilters = { companyId: string; start: number; end: number; comparison: Comparison; baseline: number };
export type MetricDefinition = { key: MetricKey; en: string; fr: string; unit: Unit };
