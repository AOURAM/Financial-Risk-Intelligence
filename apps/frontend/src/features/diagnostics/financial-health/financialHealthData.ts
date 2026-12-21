
import {
  sampleFinancials,
  performance,
  tr,
} from "../../dashboard/dashboardData";

import type {
  Language,
  DashboardMode,
  Bilingual,
} from "../../dashboard/dashboardData";

export type Dimension =
  | "liquidity"
  | "profitability"
  | "solvency"
  | "efficiency"
  | "cashflow"
  | "growth";

export type Field =
  | "revenue"
  | "netProfit"
  | "cash"
  | "currentAssets"
  | "currentLiabilities"
  | "assets"
  | "liabilities"
  | "equity"
  | "debt"
  | "operatingCashFlow"
  | "previousRevenue"
  | "previousNetProfit"
  | "inventory"
  | "receivables"
  | "shortTermInvestments"
  | "grossProfit"
  | "operatingProfit"
  | "interestExpense"
  | "averageAssets"
  | "averageEquity"
  | "averageInventory"
  | "averageReceivables"
  | "costOfGoodsSold"
  | "netCreditSales"
  | "capitalExpenditure";

export type Facts = Partial<Record<Field, number>>;

export type Indicator = {
  id: string;
  dimension: Dimension;
  label: Bilingual;
  unit: "ratio" | "percent" | "money" | "days";
  explanation: Bilingual;
  source: Bilingual;
  formula: string;
  fields: Field[];
  calculate: (values: number[]) => number | null;
};

export const dimensions = [
  {
    id: "liquidity",
    label: tr("Liquidity", "Liquidité"),
    description: tr(
      "Ability to cover short-term financial obligations.",
      "Capacité à couvrir les obligations financières à court terme."
    ),
  },
  {
    id: "profitability",
    label: tr("Profitability", "Rentabilité"),
    description: tr(
      "Ability to generate earnings from business activity.",
      "Capacité à générer des bénéfices."
    ),
  },
  {
    id: "solvency",
    label: tr("Solvency", "Solvabilité"),
    description: tr(
      "Capital structure and long-term financial obligations.",
      "Structure financière et obligations à long terme."
    ),
  },
  {
    id: "efficiency",
    label: tr("Operational Efficiency", "Efficacité opérationnelle"),
    description: tr(
      "Use of assets, inventory and working capital.",
      "Utilisation des actifs, stocks et du fonds de roulement."
    ),
  },
  {
    id: "cashflow",
    label: tr("Cash Flow Quality", "Qualité des flux"),
    description: tr(
      "Relationship between earnings and cash generation.",
      "Relation entre les bénéfices et la génération de trésorerie."
    ),
  },
  {
    id: "growth",
    label: tr("Growth & Stability", "Croissance et stabilité"),
    description: tr(
      "Evolution of financial performance over time.",
      "Évolution des performances financières dans le temps."
    ),
  },
] as const;

export const fieldLabels: Record<Field, Bilingual> = {
  revenue: tr("Revenue", "Chiffre d'affaires"),
  netProfit: tr("Net profit", "Résultat net"),
  cash: tr("Cash and equivalents", "Trésorerie et équivalents"),
  currentAssets: tr("Current assets", "Actifs courants"),
  currentLiabilities: tr("Current liabilities", "Passifs courants"),
  assets: tr("Total assets", "Total actif"),
  liabilities: tr("Total liabilities", "Total passif hors capitaux propres"),
  equity: tr("Equity", "Capitaux propres"),
  debt: tr("Interest-bearing debt", "Dettes financières"),
  operatingCashFlow: tr("Operating cash flow", "Flux opérationnels"),
  previousRevenue: tr("Previous revenue", "Chiffre d'affaires précédent"),
  previousNetProfit: tr("Previous net profit", "Résultat net précédent"),
  inventory: tr("Inventory", "Stocks"),
  receivables: tr("Net receivables", "Créances nettes"),
  shortTermInvestments: tr("Liquid short-term investments", "Placements liquides"),
  grossProfit: tr("Gross profit", "Marge brute"),
  operatingProfit: tr("Operating profit", "Résultat opérationnel"),
  interestExpense: tr("Interest expense", "Charges d'intérêts"),
  averageAssets: tr("Average assets", "Actifs moyens"),
  averageEquity: tr("Average equity", "Capitaux propres moyens"),
  averageInventory: tr("Average inventory", "Stocks moyens"),
  averageReceivables: tr("Average receivables", "Créances moyennes"),
  costOfGoodsSold: tr("Cost of goods sold", "Coût des ventes"),
  netCreditSales: tr("Net credit sales", "Ventes à crédit nettes"),
  capitalExpenditure: tr("Capital expenditure", "Investissements"),
};

const balance = tr("Balance sheet", "Bilan");
const income = tr("Income statement", "Compte de résultat");
const cashflow = tr("Cash flow statement", "Tableau des flux");
const combined = tr("Multiple financial statements", "États financiers multiples");

function divide(a: number, b: number, scale = 1) {
  return b > 0 ? (a / b) * scale : null;
}

export function getFacts(
  year: string,
  mode: DashboardMode
): Facts {
  if (mode === "empty") return {};

  const f = sampleFinancials;

  // Partial preview: only the income statement
  // is available.
  if (mode === "partial") {
    return year === "2025"
      ? {
          revenue: f.revenue,
          netProfit: f.netProfit,
        }
      : {};
  }

  const historical = performance.find(
    item => item.year === year
  );

  const previous = performance.find(
    item => Number(item.year) === Number(year) - 1
  );

  if (year === "2025") {
    return {
      revenue: f.revenue,
      netProfit: f.netProfit,
      cash: f.cash,
      currentAssets: f.currentAssets,
      currentLiabilities: f.currentLiabilities,
      assets: f.assets,
      liabilities: f.liabilities,
      equity: f.equity,
      debt: f.interestBearingDebt,
      operatingCashFlow: f.operatingCashFlow,
      previousRevenue: f.previousRevenue,
      previousNetProfit: f.previousNetProfit,
    };
  }

  if (year === "2024") {
    return {
      revenue: f.previousRevenue,
      netProfit: f.previousNetProfit,
      cash: f.previousCash,
      operatingCashFlow: historical?.cashFlow,
      previousRevenue: previous?.revenue,
    };
  }

  return {
    revenue: historical?.revenue,
    operatingCashFlow: historical?.cashFlow,
    previousRevenue: previous?.revenue,
  };
}

export const indicators: Indicator[] = [
  {
    id: "current-ratio",
    dimension: "liquidity",
    label: tr("Current ratio", "Liquidité générale"),
    unit: "ratio",
    formula: "Current assets / Current liabilities",
    fields: ["currentAssets", "currentLiabilities"],
    calculate: ([a, b]) => divide(a, b),
    source: balance,
    explanation: tr(
      "Current assets relative to short-term obligations.",
      "Actifs courants rapportés aux obligations à court terme."
    ),
  },
  {
    id: "working-capital",
    dimension: "liquidity",
    label: tr("Working capital", "Fonds de roulement net"),
    unit: "money",
    formula: "Current assets − Current liabilities",
    fields: ["currentAssets", "currentLiabilities"],
    calculate: ([a, b]) => a - b,
    source: balance,
    explanation: tr(
      "Net difference between current assets and current liabilities.",
      "Différence entre les actifs et les passifs courants."
    ),
  },
  {
    id: "quick-ratio",
    dimension: "liquidity",
    label: tr("Quick ratio", "Liquidité réduite"),
    unit: "ratio",
    formula: "(Cash + Liquid investments + Net receivables) / Current liabilities",
    fields: [
      "cash",
      "shortTermInvestments",
      "receivables",
      "currentLiabilities",
    ],
    calculate: ([a, b, c, d]) => divide(a + b + c, d),
    source: balance,
    explanation: tr(
      "Coverage of current liabilities by qualifying liquid assets.",
      "Couverture des passifs courants par les actifs liquides admissibles."
    ),
  },
  {
    id: "cash-ratio",
    dimension: "liquidity",
    label: tr("Cash ratio", "Liquidité immédiate"),
    unit: "ratio",
    formula: "(Cash + Liquid investments) / Current liabilities",
    fields: ["cash", "shortTermInvestments", "currentLiabilities"],
    calculate: ([a, b, c]) => divide(a + b, c),
    source: balance,
    explanation: tr(
      "Immediate liquidity relative to current liabilities.",
      "Liquidité immédiate rapportée aux passifs courants."
    ),
  },
  {
    id: "ocf-ratio",
    dimension: "liquidity",
    label: tr("Operating cash flow ratio", "Ratio de flux opérationnels"),
    unit: "ratio",
    formula: "Operating cash flow / Current liabilities",
    fields: ["operatingCashFlow", "currentLiabilities"],
    calculate: ([a, b]) => divide(a, b),
    source: combined,
    explanation: tr(
      "Operating cash generation relative to current obligations.",
      "Flux opérationnels rapportés aux obligations courantes."
    ),
  },
  {
    id: "net-margin",
    dimension: "profitability",
    label: tr("Net profit margin", "Marge nette"),
    unit: "percent",
    formula: "(Net profit / Revenue) × 100",
    fields: ["netProfit", "revenue"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: income,
    explanation: tr(
      "Share of revenue retained as net profit.",
      "Part du chiffre d'affaires conservée en résultat net."
    ),
  },
  {
    id: "gross-margin",
    dimension: "profitability",
    label: tr("Gross profit margin", "Marge brute"),
    unit: "percent",
    formula: "(Gross profit / Revenue) × 100",
    fields: ["grossProfit", "revenue"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: income,
    explanation: tr(
      "Revenue remaining after recognized direct costs.",
      "Chiffre d'affaires restant après les coûts directs."
    ),
  },
  {
    id: "operating-margin",
    dimension: "profitability",
    label: tr("Operating margin", "Marge opérationnelle"),
    unit: "percent",
    formula: "(Operating profit / Revenue) × 100",
    fields: ["operatingProfit", "revenue"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: income,
    explanation: tr(
      "Operating earnings relative to revenue.",
      "Résultat opérationnel rapporté au chiffre d'affaires."
    ),
  },
  {
    id: "roa",
    dimension: "profitability",
    label: tr("Return on assets", "Rentabilité des actifs"),
    unit: "percent",
    formula: "(Net profit / Average assets) × 100",
    fields: ["netProfit", "averageAssets"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: combined,
    explanation: tr(
      "Net earnings relative to average asset balances.",
      "Résultat net rapporté aux actifs moyens."
    ),
  },
  {
    id: "roe",
    dimension: "profitability",
    label: tr("Return on equity", "Rentabilité des capitaux propres"),
    unit: "percent",
    formula: "(Net profit / Average equity) × 100",
    fields: ["netProfit", "averageEquity"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: combined,
    explanation: tr(
      "Net earnings relative to average positive equity.",
      "Résultat net rapporté aux capitaux propres moyens positifs."
    ),
  },
  {
    id: "equity-ratio",
    dimension: "solvency",
    label: tr("Equity ratio", "Ratio de capitaux propres"),
    unit: "percent",
    formula: "(Equity / Total assets) × 100",
    fields: ["equity", "assets"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: balance,
    explanation: tr(
      "Share of total assets financed by equity.",
      "Part des actifs financée par les capitaux propres."
    ),
  },
  {
    id: "debt-equity",
    dimension: "solvency",
    label: tr("Debt-to-equity", "Dette / Capitaux propres"),
    unit: "ratio",
    formula: "Interest-bearing debt / Equity",
    fields: ["debt", "equity"],
    calculate: ([a, b]) => divide(a, b),
    source: combined,
    explanation: tr(
      "Interest-bearing debt relative to positive equity.",
      "Dettes financières rapportées aux capitaux propres positifs."
    ),
  },
  {
    id: "liabilities-assets",
    dimension: "solvency",
    label: tr("Liabilities-to-assets", "Passifs / Actifs"),
    unit: "percent",
    formula: "(Total liabilities / Total assets) × 100",
    fields: ["liabilities", "assets"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: balance,
    explanation: tr(
      "Share of assets financed by liabilities.",
      "Part des actifs financée par les passifs."
    ),
  },
  {
    id: "asset-turnover",
    dimension: "efficiency",
    label: tr("Asset turnover", "Rotation des actifs"),
    unit: "ratio",
    formula: "Revenue / Average assets",
    fields: ["revenue", "averageAssets"],
    calculate: ([a, b]) => divide(a, b),
    source: combined,
    explanation: tr(
      "Revenue generated relative to average assets.",
      "Chiffre d'affaires généré par rapport aux actifs moyens."
    ),
  },
  {
    id: "inventory-turnover",
    dimension: "efficiency",
    label: tr("Inventory turnover", "Rotation des stocks"),
    unit: "ratio",
    formula: "Cost of goods sold / Average inventory",
    fields: ["costOfGoodsSold", "averageInventory"],
    calculate: ([a, b]) => divide(a, b),
    source: combined,
    explanation: tr(
      "Cost of sales relative to average inventory.",
      "Coût des ventes rapporté aux stocks moyens."
    ),
  },
  {
    id: "receivables-turnover",
    dimension: "efficiency",
    label: tr("Receivables turnover", "Rotation des créances"),
    unit: "ratio",
    formula: "Net credit sales / Average receivables",
    fields: ["netCreditSales", "averageReceivables"],
    calculate: ([a, b]) => divide(a, b),
    source: combined,
    explanation: tr(
      "Net credit sales relative to average customer receivables.",
      "Ventes à crédit nettes rapportées aux créances moyennes."
    ),
  },
  {
    id: "ocf-margin",
    dimension: "cashflow",
    label: tr("Operating cash flow margin", "Marge de flux opérationnels"),
    unit: "percent",
    formula: "(Operating cash flow / Revenue) × 100",
    fields: ["operatingCashFlow", "revenue"],
    calculate: ([a, b]) => divide(a, b, 100),
    source: combined,
    explanation: tr(
      "Operating cash generated relative to revenue.",
      "Flux opérationnels générés par rapport au chiffre d'affaires."
    ),
  },
  {
    id: "cash-conversion",
    dimension: "cashflow",
    label: tr("Cash conversion of earnings", "Conversion des bénéfices en trésorerie"),
    unit: "ratio",
    formula: "Operating cash flow / Net profit",
    fields: ["operatingCashFlow", "netProfit"],
    calculate: ([a, b]) => divide(a, b),
    source: combined,
    explanation: tr(
      "Operating cash flow relative to positive net earnings.",
      "Flux opérationnels rapportés au résultat net positif."
    ),
  },
  {
    id: "free-cash-flow",
    dimension: "cashflow",
    label: tr("Free cash flow", "Flux de trésorerie disponible"),
    unit: "money",
    formula: "Operating cash flow − Capital expenditure",
    fields: ["operatingCashFlow", "capitalExpenditure"],
    calculate: ([a, b]) => b >= 0 ? a - b : null,
    source: cashflow,
    explanation: tr(
      "Operating cash remaining after capital expenditure.",
      "Flux opérationnels restants après les investissements."
    ),
  },
  {
    id: "revenue-growth",
    dimension: "growth",
    label: tr("Revenue growth", "Croissance du chiffre d'affaires"),
    unit: "percent",
    formula: "((Revenue − Previous revenue) / Previous revenue) × 100",
    fields: ["revenue", "previousRevenue"],
    calculate: ([a, b]) => divide(a - b, b, 100),
    source: income,
    explanation: tr(
      "Change in revenue between comparable reporting periods.",
      "Évolution du chiffre d'affaires entre périodes comparables."
    ),
  },
  {
    id: "profit-growth",
    dimension: "growth",
    label: tr("Net profit growth", "Croissance du résultat net"),
    unit: "percent",
    formula: "((Net profit − Previous net profit) / Previous net profit) × 100",
    fields: ["netProfit", "previousNetProfit"],
    calculate: ([a, b]) => divide(a - b, b, 100),
    source: income,
    explanation: tr(
      "Change in net profit relative to a positive prior-period profit.",
      "Évolution du résultat net par rapport à un résultat antérieur positif."
    ),
  },
];

export const coreIndicatorIds = [
  "current-ratio",
  "working-capital",
  "net-margin",
  "equity-ratio",
  "ocf-margin",
  "revenue-growth",
];

export function calculateIndicator(
  indicator: Indicator,
  facts: Facts
): number | null {
  const values = indicator.fields.map(field => facts[field]);

  if (values.some(value =>
    value === undefined || !Number.isFinite(value)
  )) {
    return null;
  }

  const result = indicator.calculate(values as number[]);

  return result !== null && Number.isFinite(result)
    ? result
    : null;
}

export function formatValue(
  value: number | null,
  unit: Indicator["unit"],
  language: Language
) {
  if (value === null) return "—";

  const formatted = new Intl.NumberFormat(
    language === "fr" ? "fr-FR" : "en-GB",
    {
      minimumFractionDigits: unit === "ratio" ? 2 : 1,
      maximumFractionDigits: unit === "ratio" ? 2 : 1,
    }
  ).format(value);

  if (unit === "ratio") return `${formatted}×`;
  if (unit === "percent") return `${formatted}%`;
  if (unit === "days") return `${formatted} d`;

  return `${formatted}M MAD`;
}

export function formatChange(
  current: number | null,
  previous: number | null,
  unit: Indicator["unit"],
  language: Language
) {
  if (current === null || previous === null) return "—";

  const difference = current - previous;
  const prefix = difference > 0 ? "+" : "";

  if (unit === "percent") {
    return `${prefix}${difference.toFixed(1)} pp`;
  }

  return prefix + formatValue(difference, unit, language);
}
