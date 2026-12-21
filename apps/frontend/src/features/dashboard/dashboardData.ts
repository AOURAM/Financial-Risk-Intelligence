
export type Language = "en" | "fr";
export type DashboardMode = "empty" | "partial" | "full";

export type Bilingual = {
  en: string;
  fr: string;
};

export const tr = (en: string, fr: string): Bilingual => ({
  en,
  fr,
});

export const sampleCompany = {
  name: "Atlas Precision Industries SARL",
  currency: "MAD",
  framework: "CGNC",
  period: "2025",
  scope: tr("Individual statements", "Comptes individuels"),
};

export const sampleFinancials = {
  revenue: 148.6,
  previousRevenue: 133.4,

  netProfit: 16.2,
  previousNetProfit: 15.0,

  cash: 24.8,
  previousCash: 25.9,

  currentAssets: 81.1,
  currentLiabilities: 49.4,

  assets: 184.2,
  nonCurrentAssets: 103.1,
  liabilities: 80.7,
  equity: 103.5,

  interestBearingDebt: 51.75,
  operatingCashFlow: 21.4,
};

const f = sampleFinancials;

export const metrics = [
  {
    id: "revenue",
    label: tr("Total revenue", "Chiffre d'affaires"),
    value: f.revenue,
    unit: "currency",
    change: ((f.revenue / f.previousRevenue - 1) * 100)
      .toFixed(1) + "%",
    availableInPartial: true,
    explanation: tr(
      "Income generated from ordinary business activities.",
      "Revenus générés par les activités ordinaires de l'entreprise."
    ),
    formula: tr(
      "Revenue from the reporting period",
      "Chiffre d'affaires de la période"
    ),
    source: tr("Income statement", "Compte de résultat"),
  },
  {
    id: "profit",
    label: tr("Net profit", "Résultat net"),
    value: f.netProfit,
    unit: "currency",
    change: ((f.netProfit / f.previousNetProfit - 1) * 100)
      .toFixed(1) + "%",
    availableInPartial: true,
    explanation: tr(
      "Profit remaining after recognized expenses and taxes.",
      "Résultat restant après les charges et les impôts comptabilisés."
    ),
    formula: tr(
      "Total income − total expenses",
      "Total des produits − total des charges"
    ),
    source: tr("Income statement", "Compte de résultat"),
  },
  {
    id: "cash",
    label: tr("Cash balance", "Trésorerie disponible"),
    value: f.cash,
    unit: "currency",
    change: ((f.cash / f.previousCash - 1) * 100)
      .toFixed(1) + "%",
    availableInPartial: false,
    explanation: tr(
      "Cash and cash equivalents at the reporting date.",
      "Trésorerie et équivalents à la date de clôture."
    ),
    formula: tr(
      "Cash + qualifying cash equivalents",
      "Trésorerie + équivalents admissibles"
    ),
    source: tr("Balance sheet", "Bilan"),
  },
  {
    id: "liquidity",
    label: tr("Current ratio", "Liquidité générale"),
    value: f.currentAssets / f.currentLiabilities,
    unit: "ratio",
    change: null,
    availableInPartial: false,
    explanation: tr(
      "Current assets relative to short-term obligations.",
      "Actifs courants rapportés aux dettes à court terme."
    ),
    formula: tr(
      "Current assets / Current liabilities",
      "Actifs courants / Passifs courants"
    ),
    source: tr("Balance sheet", "Bilan"),
  },
  {
    id: "margin",
    label: tr("Net profit margin", "Marge nette"),
    value: f.netProfit / f.revenue * 100,
    unit: "percent",
    change: null,
    availableInPartial: true,
    explanation: tr(
      "The share of revenue retained as net profit.",
      "Part du chiffre d'affaires conservée en résultat net."
    ),
    formula: tr(
      "(Net profit / Revenue) × 100",
      "(Résultat net / Chiffre d'affaires) × 100"
    ),
    source: tr("Income statement", "Compte de résultat"),
  },
  {
    id: "leverage",
    label: tr("Debt-to-equity", "Dette / Capitaux propres"),
    value: f.interestBearingDebt / f.equity,
    unit: "ratio",
    change: null,
    availableInPartial: false,
    explanation: tr(
      "Interest-bearing financial debt relative to equity.",
      "Dettes financières portant intérêt rapportées aux capitaux propres."
    ),
    formula: tr(
      "Interest-bearing debt / Equity",
      "Dettes financières / Capitaux propres"
    ),
    source: tr("Balance sheet and debt schedule", "Bilan et échéancier de dette"),
  },
];

export type Metric = typeof metrics[number];

export const performance = [
  { year: "2021", revenue: 93.2, expenses: 77.4, cashFlow: 12.3 },
  { year: "2022", revenue: 106.8, expenses: 88.6, cashFlow: 14.8 },
  { year: "2023", revenue: 119.5, expenses: 98.1, cashFlow: 16.1 },
  { year: "2024", revenue: 133.4, expenses: 109.7, cashFlow: 19.2 },
  { year: "2025", revenue: 148.6, expenses: 125.2, cashFlow: 21.4 },
];

export const diagnostics = [
  {
    id: "financial-health",
    title: tr("Financial Health", "Santé financière"),
    description: tr(
      "Profitability, liquidity and leverage.",
      "Rentabilité, liquidité et endettement."
    ),
    fullValue: "1.64×",
    fullIndicator: tr("Current ratio", "Liquidité générale"),
    partialValue: "10.9%",
    partialIndicator: tr("Net profit margin", "Marge nette"),
    missing: tr(
      "Additional statements required for a complete review.",
      "États financiers supplémentaires nécessaires."
    ),
  },
  {
    id: "credit-risk",
    title: tr("Credit Risk", "Risque de crédit"),
    description: tr(
      "Repayment capacity and financial obligations.",
      "Capacité de remboursement et obligations financières."
    ),
    fullValue: "0.50×",
    fullIndicator: tr("Debt-to-equity indicator", "Ratio dette / capitaux propres"),
    partialValue: null,
    partialIndicator: null,
    missing: tr(
      "Additional debt and repayment evidence required.",
      "Justificatifs de dette et de remboursement nécessaires."
    ),
  },
  {
    id: "fraud-detection",
    title: tr("Fraud & Anomaly Review", "Revue des anomalies"),
    description: tr(
      "Unusual observations requiring human investigation.",
      "Observations inhabituelles nécessitant une revue humaine."
    ),
    fullValue: "3",
    fullIndicator: tr("Illustrative observations", "Observations fictives"),
    partialValue: null,
    partialIndicator: null,
    missing: tr(
      "Supporting transaction evidence required.",
      "Pièces justificatives des transactions nécessaires."
    ),
  },
  {
    id: "cash-flow",
    title: tr("Cash Flow Intelligence", "Analyse des flux de trésorerie"),
    description: tr(
      "Operating, investing and financing cash flows.",
      "Flux opérationnels, d'investissement et de financement."
    ),
    fullValue: "21.4M",
    fullIndicator: tr("Operating cash flow · MAD", "Flux opérationnels · MAD"),
    partialValue: null,
    partialIndicator: null,
    missing: tr(
      "Qualified cash flow information required.",
      "Informations de trésorerie qualifiées nécessaires."
    ),
  },
  {
    id: "bankruptcy-risk",
    title: tr("Bankruptcy Risk", "Risque de défaillance"),
    description: tr(
      "Financial distress assessment when methodology is applicable.",
      "Évaluation de la détresse financière selon la méthodologie applicable."
    ),
    fullValue: null,
    fullIndicator: null,
    partialValue: null,
    partialIndicator: null,
    missing: tr(
      "Model eligibility and evidence not established.",
      "Admissibilité du modèle et données non établies."
    ),
  },
];

export const recentActivity = [
  {
    name: "Income Statement FY 2025.pdf",
    type: tr("Financial statement", "État financier"),
    status: tr("Demo validated", "Validé — démo"),
    date: "2026-12-18",
  },
  {
    name: "Balance Sheet FY 2025.xlsx",
    type: tr("Financial statement", "État financier"),
    status: tr("Demo validated", "Validé — démo"),
    date: "2026-12-18",
  },
  {
    name: "Financial Health — FY 2025",
    type: tr("Diagnostic preview", "Aperçu du diagnostic"),
    status: tr("Demo completed", "Terminé — démo"),
    date: "2026-12-19",
  },
];

export const sampleDocuments = {
  full: {
    received: 8,
    validated: 6,
    pending: 2,
  },
  partial: {
    received: 1,
    validated: 1,
    pending: 0,
  },
  empty: {
    received: 0,
    validated: 0,
    pending: 0,
  },
};

export function formatMetric(
  metric: Metric,
  language: Language
) {
  const formatter = new Intl.NumberFormat(
    language === "fr" ? "fr-FR" : "en-GB",
    {
      minimumFractionDigits: metric.unit === "ratio" ? 2 : 1,
      maximumFractionDigits: metric.unit === "ratio" ? 2 : 1,
    }
  );

  const value = formatter.format(metric.value);

  if (metric.unit === "currency") return `${value}M`;
  if (metric.unit === "ratio") return `${value}×`;

  return `${value}%`;
}
