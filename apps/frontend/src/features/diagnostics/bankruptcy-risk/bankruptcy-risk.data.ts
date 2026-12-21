import {
  sampleFinancials,
} from "../../dashboard/dashboardData";

import { tr } from "./bankruptcy-risk.i18n";

import type {
  BankruptcyFacts,
  BankruptcyIndicator,
  BankruptcyUnit,
  DashboardMode,
  Language,
  ModelDefinition,
  Bilingual,
} from "./bankruptcy-risk.types";

const f = sampleFinancials;

export function getBankruptcyFacts(
  mode: DashboardMode
): BankruptcyFacts {

  if (mode === "empty") return {};

  if (mode === "partial") {
    return {
      netProfit: f.netProfit,
    };
  }

  return {
    currentAssets: f.currentAssets,
    currentLiabilities: f.currentLiabilities,
    assets: f.assets,
    liabilities: f.liabilities,
    equity: f.equity,
    debt: f.interestBearingDebt,
    cash: f.cash,
    previousCash: f.previousCash,
    operatingCashFlow: f.operatingCashFlow,
    netProfit: f.netProfit,
  };
}

function divide(
  numerator?: number,
  denominator?: number
): number | null {

  if (
    numerator === undefined ||
    denominator === undefined ||
    denominator <= 0
  ) {
    return null;
  }

  return numerator / denominator;
}

function percent(
  numerator?: number,
  denominator?: number
): number | null {

  const result = divide(numerator, denominator);

  return result === null ? null : result * 100;
}

export function formatBankruptcy(
  value: number | null | undefined,
  language: Language,
  unit: BankruptcyUnit = "currency"
) {

  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  const formatted = new Intl.NumberFormat(
    language === "fr" ? "fr-FR" : "en-US",
    {
      minimumFractionDigits: unit === "ratio" ? 2 : 1,
      maximumFractionDigits: unit === "ratio" ? 2 : 1,
    }
  ).format(value);

  if (unit === "ratio") return `${formatted} ×`;

  if (unit === "percent") return `${formatted}%`;

  return `${formatted} M MAD`;
}

export const fieldLabels: Record<
  keyof BankruptcyFacts,
  Bilingual
> = {
  currentAssets: tr("Current assets", "Actifs courants"),

  currentLiabilities: tr(
    "Current liabilities",
    "Passifs courants"
  ),

  assets: tr("Total assets", "Total des actifs"),

  liabilities: tr(
    "Total liabilities",
    "Total des passifs"
  ),

  equity: tr("Equity", "Capitaux propres"),

  debt: tr("Financial debt", "Dette financière"),

  cash: tr("Cash balance", "Trésorerie"),

  previousCash: tr(
    "Previous cash balance",
    "Trésorerie précédente"
  ),

  operatingCashFlow: tr(
    "Operating cash flow",
    "Flux opérationnels"
  ),

  netProfit: tr("Net profit", "Résultat net"),

  retainedEarnings: tr(
    "Retained earnings",
    "Résultats non distribués"
  ),

  ebit: tr("EBIT", "Résultat avant intérêts et impôts"),

  interestExpense: tr(
    "Interest expense",
    "Charges d'intérêts"
  ),
};

export const bankruptcyIndicators:
  BankruptcyIndicator[] = [

  {
    id: "current-ratio",
    label: tr("Current ratio", "Liquidité générale"),
    formula: tr(
      "Current assets / Current liabilities",
      "Actifs courants / Passifs courants"
    ),
    explanation: tr(
      "Measures current assets relative to short-term obligations.",
      "Mesure les actifs courants par rapport aux obligations à court terme."
    ),
    source: tr("Balance sheet", "Bilan"),
    group: "liquidity",
    color: "teal",
    unit: "ratio",
    fields: ["currentAssets", "currentLiabilities"],
    calculate: f =>
      divide(f.currentAssets, f.currentLiabilities),
  },

  {
    id: "working-capital",
    label: tr(
      "Net working capital",
      "Fonds de roulement net"
    ),
    formula: tr(
      "Current assets − Current liabilities",
      "Actifs courants − Passifs courants"
    ),
    explanation: tr(
      "The difference between current assets and current liabilities.",
      "La différence entre les actifs et passifs courants."
    ),
    source: tr("Balance sheet", "Bilan"),
    group: "liquidity",
    color: "gold",
    unit: "currency",
    fields: ["currentAssets", "currentLiabilities"],
    calculate: f =>
      f.currentAssets !== undefined &&
      f.currentLiabilities !== undefined
        ? f.currentAssets - f.currentLiabilities
        : null,
  },

  {
    id: "debt-equity",
    label: tr("Debt-to-equity", "Dette / Capitaux propres"),
    formula: tr(
      "Financial debt / Equity",
      "Dette financière / Capitaux propres"
    ),
    explanation: tr(
      "Measures financial debt relative to equity.",
      "Mesure la dette financière par rapport aux capitaux propres."
    ),
    source: tr("Balance sheet", "Bilan"),
    group: "solvency",
    color: "plum",
    unit: "ratio",
    fields: ["debt", "equity"],
    calculate: f => divide(f.debt, f.equity),
  },

  {
    id: "equity-assets",
    label: tr(
      "Equity-to-assets",
      "Capitaux propres / Actifs"
    ),
    formula: tr(
      "Equity / Total assets × 100",
      "Capitaux propres / Total actifs × 100"
    ),
    explanation: tr(
      "Shows the proportion of assets financed by equity.",
      "Indique la proportion des actifs financés par les capitaux propres."
    ),
    source: tr("Balance sheet", "Bilan"),
    group: "structure",
    color: "teal",
    unit: "percent",
    fields: ["equity", "assets"],
    calculate: f => percent(f.equity, f.assets),
  },

  {
    id: "operating-cash-flow",
    label: tr(
      "Operating cash flow",
      "Flux opérationnels"
    ),
    formula: tr(
      "Reported operating cash flow",
      "Flux opérationnels déclarés"
    ),
    explanation: tr(
      "Cash generated or consumed by operating activities.",
      "Trésorerie générée ou consommée par les activités opérationnelles."
    ),
    source: tr(
      "Cash flow statement",
      "Tableau des flux"
    ),
    group: "cash-flow",
    color: "gold",
    unit: "currency",
    fields: ["operatingCashFlow"],
    calculate: f => f.operatingCashFlow ?? null,
  },

  {
    id: "cash-movement",
    label: tr(
      "Cash balance movement",
      "Variation de trésorerie"
    ),
    formula: tr(
      "(Current cash / Previous cash − 1) × 100",
      "(Trésorerie actuelle / précédente − 1) × 100"
    ),
    explanation: tr(
      "Measures the change in closing cash between comparable periods.",
      "Mesure la variation de trésorerie entre deux périodes comparables."
    ),
    source: tr("Comparative balance sheets", "Bilans comparatifs"),
    group: "cash-flow",
    color: "plum",
    unit: "percent",
    fields: ["cash", "previousCash"],
    calculate: f => {
      const result = divide(f.cash, f.previousCash);
      return result === null ? null : (result - 1) * 100;
    },
  },

  {
    id: "liabilities-assets",
    label: tr("Liabilities-to-assets", "Passifs / Actifs"),
    formula: tr(
      "Total liabilities / Total assets × 100",
      "Total passifs / Total actifs × 100"
    ),
    explanation: tr(
      "Share of assets financed through liabilities.",
      "Part des actifs financés par les passifs."
    ),
    source: tr("Balance sheet", "Bilan"),
    group: "structure",
    color: "plum",
    unit: "percent",
    fields: ["liabilities", "assets"],
    calculate: f => percent(f.liabilities, f.assets),
  },

  {
    id: "ocf-debt",
    label: tr(
      "Operating cash flow / Debt",
      "Flux opérationnels / Dette"
    ),
    formula: tr(
      "Operating cash flow / Financial debt",
      "Flux opérationnels / Dette financière"
    ),
    explanation: tr(
      "Compares operating cash generation with outstanding financial debt.",
      "Compare les flux opérationnels à la dette financière."
    ),
    source: tr(
      "Balance sheet and cash flow statement",
      "Bilan et tableau des flux"
    ),
    group: "solvency",
    color: "teal",
    unit: "ratio",
    fields: ["operatingCashFlow", "debt"],
    calculate: f => divide(f.operatingCashFlow, f.debt),
  },

  {
    id: "retained-assets",
    label: tr(
      "Retained earnings / Assets",
      "Résultats non distribués / Actifs"
    ),
    formula: tr(
      "Retained earnings / Total assets × 100",
      "Résultats non distribués / Actifs × 100"
    ),
    explanation: tr(
      "Measures accumulated retained earnings relative to assets.",
      "Mesure les résultats accumulés par rapport aux actifs."
    ),
    source: tr("Balance sheet and notes", "Bilan et annexes"),
    group: "profitability",
    color: "gold",
    unit: "percent",
    fields: ["retainedEarnings", "assets"],
    calculate: f => percent(f.retainedEarnings, f.assets),
  },

  {
    id: "ebit-assets",
    label: tr("EBIT / Assets", "EBIT / Actifs"),
    formula: tr(
      "EBIT / Total assets × 100",
      "EBIT / Total actifs × 100"
    ),
    explanation: tr(
      "Measures EBIT relative to the asset base.",
      "Mesure l'EBIT par rapport aux actifs."
    ),
    source: tr(
      "Income statement and balance sheet",
      "Compte de résultat et bilan"
    ),
    group: "profitability",
    color: "teal",
    unit: "percent",
    fields: ["ebit", "assets"],
    calculate: f => percent(f.ebit, f.assets),
  },

  {
    id: "interest-coverage",
    label: tr(
      "Interest coverage",
      "Couverture des intérêts"
    ),
    formula: tr(
      "EBIT / Interest expense",
      "EBIT / Charges d'intérêts"
    ),
    explanation: tr(
      "Compares EBIT with interest expenses.",
      "Compare l'EBIT aux charges d'intérêts."
    ),
    source: tr("Income statement and notes", "Compte de résultat et annexes"),
    group: "solvency",
    color: "gold",
    unit: "ratio",
    fields: ["ebit", "interestExpense"],
    calculate: f => divide(f.ebit, f.interestExpense),
  },
];

export const resilienceHistory = [
  { year: "2021", cashFlow: 12.3, profit: null },
  { year: "2022", cashFlow: 14.8, profit: null },
  { year: "2023", cashFlow: 16.1, profit: null },
  { year: "2024", cashFlow: 19.2, profit: 15.0 },
  { year: "2025", cashFlow: 21.4, profit: 16.2 },
];

export const bankruptcyModels: ModelDefinition[] = [
  {
    id: "altman",
    name: "Altman Z-Score",
    inputs: tr(
      "Working capital, retained earnings, EBIT, assets, equity, debt and revenue, depending on the model variant.",
      "Fonds de roulement, résultats non distribués, EBIT, actifs, capitaux propres, dettes et chiffre d'affaires, selon la variante."
    ),
    missing: tr(
      "Retained earnings, verified EBIT and model variant eligibility.",
      "Résultats non distribués, EBIT vérifié et admissibilité de la variante."
    ),
    limitations: tr(
      "The appropriate model variant and its applicability must be validated.",
      "La variante appropriée et son applicabilité doivent être validées."
    ),
  },
  {
    id: "springate",
    name: "Springate",
    inputs: tr(
      "Working capital, total assets, EBIT, earnings before tax, current liabilities and sales.",
      "Fonds de roulement, actifs, EBIT, résultat avant impôts, passifs courants et ventes."
    ),
    missing: tr(
      "Verified EBIT and earnings before tax.",
      "EBIT et résultat avant impôts vérifiés."
    ),
    limitations: tr(
      "Requires validation for the entity population and accounting framework.",
      "Nécessite une validation pour la population et le référentiel comptable."
    ),
  },
  {
    id: "ohlson",
    name: "Ohlson O-Score",
    inputs: tr(
      "Financial statement variables, historical income, funds from operations and required economic inputs.",
      "Variables financières, résultats historiques, fonds générés et données économiques requises."
    ),
    missing: tr(
      "Funds from operations definition and required economic inputs.",
      "Définition des fonds générés et données économiques requises."
    ),
    limitations: tr(
      "Historical calibration may not transfer to the selected company or jurisdiction.",
      "Le calibrage historique peut ne pas être applicable à l'entreprise ou au pays."
    ),
  },
];