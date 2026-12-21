
import {
  performance,
  tr,
} from "../../dashboard/dashboardData";

import type {
  Language,
  DashboardMode,
  Bilingual,
} from "../../dashboard/dashboardData";

import {
  getFacts,
} from "../financial-health/financialHealthData";

export type CashField =
  | "revenue"
  | "netProfit"
  | "cash"
  | "openingCash"
  | "operatingCashFlow"
  | "investingCashFlow"
  | "financingCashFlow"
  | "otherCashFlow"
  | "previousOCF"
  | "capex"
  | "currentAssets"
  | "currentLiabilities"
  | "debt"
  | "assets"
  | "nonCashAdjustments"
  | "receivablesImpact"
  | "inventoryImpact"
  | "payablesImpact"
  | "receivables"
  | "inventory"
  | "payables"
  | "averageReceivables"
  | "averageInventory"
  | "averagePayables"
  | "creditSales"
  | "creditPurchases"
  | "costOfSales"
  | "eligibleCash"
  | "monthlyBurn"
  | "debtPayments";

export type CashFacts = Partial<
  Record<CashField, number>
>;

export type CashDimension =
  | "overview"
  | "statement"
  | "working-capital"
  | "forecast";

export type CashUnit =
  | "money"
  | "percent"
  | "ratio"
  | "days"
  | "months";

export type CashIndicator = {
  id: string;
  label: Bilingual;
  unit: CashUnit;
  fields: CashField[];
  formula: Bilingual;
  calculate: (values: number[]) => number | null;
  color: "teal" | "gold" | "plum" | "critical";
};

export const cashDimensions = [
  {
    id: "overview",
    label: tr("Overview", "Vue d'ensemble"),
  },
  {
    id: "statement",
    label: tr("Cash flow statement", "Tableau des flux"),
  },
  {
    id: "working-capital",
    label: tr("Working capital & liquidity", "BFR et liquidité"),
  },
  {
    id: "forecast",
    label: tr("13-week forecast", "Prévision à 13 semaines"),
  },
] as const;

export const cashFieldLabels: Record<CashField, Bilingual> = {
  revenue: tr("Revenue", "Chiffre d'affaires"),
  netProfit: tr("Net profit", "Résultat net"),
  cash: tr("Closing cash", "Trésorerie finale"),
  openingCash: tr("Opening cash", "Trésorerie initiale"),
  operatingCashFlow: tr("Operating cash flow", "Flux opérationnels"),
  investingCashFlow: tr("Investing cash flow", "Flux d'investissement"),
  financingCashFlow: tr("Financing cash flow", "Flux de financement"),
  otherCashFlow: tr("Other cash movements", "Autres mouvements"),
  previousOCF: tr("Previous operating cash flow", "Flux opérationnels précédents"),
  capex: tr("Capital expenditure", "Dépenses d'investissement"),
  currentAssets: tr("Current assets", "Actifs courants"),
  currentLiabilities: tr("Current liabilities", "Passifs courants"),
  debt: tr("Financial debt", "Dette financière"),
  assets: tr("Total assets", "Total actif"),
  nonCashAdjustments: tr("Non-cash adjustments", "Ajustements non monétaires"),
  receivablesImpact: tr("Receivables cash impact", "Impact des créances"),
  inventoryImpact: tr("Inventory cash impact", "Impact des stocks"),
  payablesImpact: tr("Payables cash impact", "Impact des dettes fournisseurs"),
  receivables: tr("Receivables", "Créances clients"),
  inventory: tr("Inventory", "Stocks"),
  payables: tr("Trade payables", "Dettes fournisseurs"),
  averageReceivables: tr("Average receivables", "Créances moyennes"),
  averageInventory: tr("Average inventory", "Stocks moyens"),
  averagePayables: tr("Average payables", "Dettes fournisseurs moyennes"),
  creditSales: tr("Net credit sales", "Ventes nettes à crédit"),
  creditPurchases: tr("Net credit purchases", "Achats nets à crédit"),
  costOfSales: tr("Cost of sales", "Coût des ventes"),
  eligibleCash: tr("Unrestricted cash", "Trésorerie non affectée"),
  monthlyBurn: tr("Monthly net cash burn", "Consommation nette mensuelle"),
  debtPayments: tr("Principal repayments", "Remboursements de principal"),
};

export function getCashFacts(
  year: string,
  mode: DashboardMode,
  extended = false
): CashFacts {

  const facts = getFacts(year, mode);

  const previous = performance.find(
    item => Number(item.year) === Number(year) - 1
  );

  const result: CashFacts = {
    ...facts,
    previousOCF:
      mode === "full"
        ? previous?.cashFlow
        : undefined,
  };

  if (mode === "full" && year === "2025") {
    result.openingCash = getFacts(
      "2024",
      "full"
    ).cash;

    if (extended) {
      Object.assign(result, {
        investingCashFlow: -15.2,
        financingCashFlow: -7.3,
        otherCashFlow: 0,
        capex: 12.8,

        nonCashAdjustments: 7.5,

        receivablesImpact: -2.8,
        inventoryImpact: -1.1,
        payablesImpact: 1.6,

        debtPayments: 9.45,
      });
    }
  }

  return result;
}

const divide = (
  a: number,
  b: number,
  scale = 1
): number | null =>
  b > 0 ? (a / b) * scale : null;

export const cashIndicators: CashIndicator[] = [
  {
    id: "ocf",
    label: tr("Operating cash flow", "Flux opérationnels"),
    unit: "money",
    fields: ["operatingCashFlow"],
    formula: tr("Operating cash flow", "Flux opérationnels"),
    calculate: ([a]) => a,
    color: "teal",
  },
  {
    id: "fcf",
    label: tr("Free cash flow", "Flux de trésorerie disponible"),
    unit: "money",
    fields: ["operatingCashFlow", "capex"],
    formula: tr(
      "Operating cash flow − Capital expenditure",
      "Flux opérationnels − Dépenses d'investissement"
    ),
    calculate: ([a, b]) => a - b,
    color: "gold",
  },
  {
    id: "conversion",
    label: tr("Cash conversion ratio", "Ratio de conversion en trésorerie"),
    unit: "ratio",
    fields: ["operatingCashFlow", "netProfit"],
    formula: tr(
      "Operating cash flow / Net profit",
      "Flux opérationnels / Résultat net"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "plum",
  },
  {
    id: "ocf-margin",
    label: tr("Operating cash flow margin", "Marge de trésorerie opérationnelle"),
    unit: "percent",
    fields: ["operatingCashFlow", "revenue"],
    formula: tr(
      "Operating cash flow / Revenue × 100",
      "Flux opérationnels / Chiffre d'affaires × 100"
    ),
    calculate: ([a, b]) => divide(a, b, 100),
    color: "teal",
  },
  {
    id: "investing",
    label: tr("Investing cash flow", "Flux d'investissement"),
    unit: "money",
    fields: ["investingCashFlow"],
    formula: tr("Net investing flows", "Flux nets d'investissement"),
    calculate: ([a]) => a,
    color: "gold",
  },
  {
    id: "financing",
    label: tr("Financing cash flow", "Flux de financement"),
    unit: "money",
    fields: ["financingCashFlow"],
    formula: tr("Net financing flows", "Flux nets de financement"),
    calculate: ([a]) => a,
    color: "plum",
  },
  {
    id: "cash-movement",
    label: tr("Net cash movement", "Variation nette de trésorerie"),
    unit: "money",
    fields: ["cash", "openingCash"],
    formula: tr(
      "Closing cash − Opening cash",
      "Trésorerie finale − Trésorerie initiale"
    ),
    calculate: ([a, b]) => a - b,
    color: "critical",
  },
  {
    id: "cash-growth",
    label: tr("Cash balance change", "Variation de la trésorerie"),
    unit: "percent",
    fields: ["cash", "openingCash"],
    formula: tr(
      "(Closing cash − Opening cash) / Opening cash × 100",
      "(Trésorerie finale − Trésorerie initiale) / Trésorerie initiale × 100"
    ),
    calculate: ([a, b]) => divide(a - b, b, 100),
    color: "critical",
  },
  {
    id: "ocf-growth",
    label: tr("Operating cash flow growth", "Croissance des flux opérationnels"),
    unit: "percent",
    fields: ["operatingCashFlow", "previousOCF"],
    formula: tr(
      "(Current OCF − Previous OCF) / Previous OCF × 100",
      "(Flux actuels − Flux précédents) / Flux précédents × 100"
    ),
    calculate: ([a, b]) => divide(a - b, b, 100),
    color: "teal",
  },
  {
    id: "fcf-margin",
    label: tr("Free cash flow margin", "Marge de trésorerie disponible"),
    unit: "percent",
    fields: ["operatingCashFlow", "capex", "revenue"],
    formula: tr(
      "(Operating cash flow − Capex) / Revenue × 100",
      "(Flux opérationnels − Investissements) / CA × 100"
    ),
    calculate: ([a, b, c]) => divide(a - b, c, 100),
    color: "gold",
  },
  {
    id: "capex-coverage",
    label: tr("Capital expenditure coverage", "Couverture des investissements"),
    unit: "ratio",
    fields: ["operatingCashFlow", "capex"],
    formula: tr(
      "Operating cash flow / Capex",
      "Flux opérationnels / Investissements"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "gold",
  },
  {
    id: "cash-current",
    label: tr("Cash / current liabilities", "Trésorerie / Passifs courants"),
    unit: "ratio",
    fields: ["cash", "currentLiabilities"],
    formula: tr(
      "Reported cash / Current liabilities",
      "Trésorerie déclarée / Passifs courants"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "teal",
  },
  {
    id: "ocf-current",
    label: tr("Operating cash flow coverage", "Couverture par flux opérationnels"),
    unit: "ratio",
    fields: ["operatingCashFlow", "currentLiabilities"],
    formula: tr(
      "Operating cash flow / Current liabilities",
      "Flux opérationnels / Passifs courants"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "teal",
  },
  {
    id: "ocf-debt",
    label: tr("Cash flow to debt", "Flux opérationnels / Dette"),
    unit: "ratio",
    fields: ["operatingCashFlow", "debt"],
    formula: tr(
      "Operating cash flow / Financial debt",
      "Flux opérationnels / Dette financière"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "plum",
  },
  {
    id: "working-capital",
    label: tr("Net working capital", "Fonds de roulement net"),
    unit: "money",
    fields: ["currentAssets", "currentLiabilities"],
    formula: tr(
      "Current assets − Current liabilities",
      "Actifs courants − Passifs courants"
    ),
    calculate: ([a, b]) => a - b,
    color: "teal",
  },
  {
    id: "operating-wc",
    label: tr("Operating working capital", "Besoin en fonds de roulement"),
    unit: "money",
    fields: ["receivables", "inventory", "payables"],
    formula: tr(
      "Receivables + Inventory − Trade payables",
      "Créances + Stocks − Dettes fournisseurs"
    ),
    calculate: ([a, b, c]) => a + b - c,
    color: "gold",
  },
  {
    id: "wc-impact",
    label: tr("Working capital cash impact", "Impact du BFR sur la trésorerie"),
    unit: "money",
    fields: ["receivablesImpact", "inventoryImpact", "payablesImpact"],
    formula: tr(
      "Receivables + Inventory + Payables cash impacts",
      "Somme des impacts des créances, stocks et fournisseurs"
    ),
    calculate: ([a, b, c]) => a + b + c,
    color: "gold",
  },
  {
    id: "dso",
    label: tr("Days sales outstanding", "Délai de paiement clients"),
    unit: "days",
    fields: ["averageReceivables", "creditSales"],
    formula: tr(
      "Average receivables / Net credit sales × 365",
      "Créances moyennes / Ventes à crédit × 365"
    ),
    calculate: ([a, b]) => divide(a, b, 365),
    color: "teal",
  },
  {
    id: "dio",
    label: tr("Days inventory outstanding", "Durée de stockage"),
    unit: "days",
    fields: ["averageInventory", "costOfSales"],
    formula: tr(
      "Average inventory / Cost of sales × 365",
      "Stocks moyens / Coût des ventes × 365"
    ),
    calculate: ([a, b]) => divide(a, b, 365),
    color: "gold",
  },
  {
    id: "dpo",
    label: tr("Days payable outstanding", "Délai de paiement fournisseurs"),
    unit: "days",
    fields: ["averagePayables", "creditPurchases"],
    formula: tr(
      "Average payables / Net credit purchases × 365",
      "Dettes fournisseurs moyennes / Achats à crédit × 365"
    ),
    calculate: ([a, b]) => divide(a, b, 365),
    color: "plum",
  },
  {
    id: "ccc",
    label: tr("Cash conversion cycle", "Cycle de conversion de trésorerie"),
    unit: "days",
    fields: [
      "averageReceivables",
      "creditSales",
      "averageInventory",
      "costOfSales",
      "averagePayables",
      "creditPurchases",
    ],
    formula: tr(
      "DSO + DIO − DPO",
      "Délai clients + Durée de stockage − Délai fournisseurs"
    ),
    calculate: ([a, b, c, d, e, f]) =>
      b > 0 && d > 0 && f > 0
        ? (a / b + c / d - e / f) * 365
        : null,
    color: "plum",
  },
  {
    id: "runway",
    label: tr("Cash runway", "Autonomie de trésorerie"),
    unit: "months",
    fields: ["eligibleCash", "monthlyBurn"],
    formula: tr(
      "Unrestricted cash / Positive monthly net cash burn",
      "Trésorerie non affectée / Consommation nette mensuelle positive"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "critical",
  },
  {
    id: "cash-assets",
    label: tr("Cash to total assets", "Trésorerie / Total actif"),
    unit: "percent",
    fields: ["cash", "assets"],
    formula: tr(
      "Cash / Total assets × 100",
      "Trésorerie / Total actif × 100"
    ),
    calculate: ([a, b]) => divide(a, b, 100),
    color: "teal",
  },
  {
    id: "principal-coverage",
    label: tr("Principal repayment coverage", "Couverture du principal"),
    unit: "ratio",
    fields: ["operatingCashFlow", "debtPayments"],
    formula: tr(
      "Operating cash flow / Principal repayments",
      "Flux opérationnels / Remboursements du principal"
    ),
    calculate: ([a, b]) => divide(a, b),
    color: "plum",
  },
];

export function evaluateCashIndicator(
  indicator: CashIndicator,
  facts: CashFacts
): number | null {

  const inputs = indicator.fields.map(
    field => facts[field]
  );

  if (
    inputs.some(
      value =>
        typeof value !== "number" ||
        !Number.isFinite(value)
    )
  ) {
    return null;
  }

  const value = indicator.calculate(
    inputs as number[]
  );

  return value !== null && Number.isFinite(value)
    ? value
    : null;
}

export function formatCash(
  value: number | null | undefined,
  language: Language,
  unit: CashUnit = "money"
) {
  if (value === undefined || value === null) {
    return "—";
  }

  const number = new Intl.NumberFormat(
    language === "fr" ? "fr-FR" : "en-GB",
    {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }
  ).format(value);

  const suffix = {
    money: "M MAD",
    percent: "%",
    ratio: "×",
    days: language === "fr" ? "j" : "days",
    months: language === "fr" ? "mois" : "months",
  };

  return `${number} ${suffix[unit]}`;
}

export const cashHistory = performance.map(item => ({
  year: item.year,
  operating: item.cashFlow,
}));

export const cashChartStyle = {
  background: "var(--db-surface)",
  border: "1px solid var(--db-border)",
  color: "var(--db-ink)",
  borderRadius: 8,
};

export type ForecastRow = {
  week: number;
  opening: number;
  receipts: number;
  payments: number;
  closing: number;
};

export function buildForecast(
  openingCash: number,
  delayReceipts: boolean,
  expenseChange: number
): ForecastRow[] {

  const receipts = [
    6, 6.3, 5.8, 6.1, 6, 6.2, 5.8,
    6, 6.4, 6.5, 6.7, 6.5, 6.4,
  ];

  const operatingPayments = [
    5.8, 5.9, 5.9, 6, 6, 6, 6.1,
    6.1, 6, 6, 6.1, 6.1, 6.1,
  ];

  const otherPayments = [
    0.4, 0, 0, 0.6, 0, 0.5, 3.2,
    2.1, 0, 0, 0, 0, 0,
  ];

  let balance = openingCash;

  return receipts.map((amount, index) => {

    const incoming = delayReceipts
      ? index === 0
        ? 0
        : receipts[index - 1]
      : amount;

    const outgoing =
      operatingPayments[index] *
        (1 + expenseChange / 100) +
      otherPayments[index];

    const opening = balance;

    balance = opening + incoming - outgoing;

    return {
      week: index + 1,
      opening,
      receipts: incoming,
      payments: outgoing,
      closing: balance,
    };
  });
}
