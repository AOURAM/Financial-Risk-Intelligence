import { tr } from "../../dashboard/dashboardData";

import type {
  Language,
  DashboardMode,
  Bilingual,
} from "../../dashboard/dashboardData";

import {
  getFacts,
  fieldLabels,
} from "../financial-health/financialHealthData";

import type {
  Field,
  Facts,
} from "../financial-health/financialHealthData";

export type CreditDimension =
  | "repayment"
  | "leverage"
  | "liquidity"
  | "cashflow"
  | "payment"
  | "exposure";

type ExtraField =
  | "cfads"
  | "scheduledPrincipal"
  | "scheduledInterest"
  | "previousCashFlow"
  | "shortTermDebt"
  | "variableDebt"
  | "largestLender"
  | "overdueDebt"
  | "collateralValue"
  | "securedDebt";

export type CreditField = Field | ExtraField;

export type CreditFacts =
  Facts & Partial<Record<ExtraField, number>>;

export type CreditIndicator = {
  id: string;
  dimension: CreditDimension;
  label: Bilingual;
  explanation: Bilingual;
  unit: "ratio" | "money" | "percent";
  fields: CreditField[];
  formula: string;
  source: Bilingual;
  calculate: (values: number[]) => number | null;
};

export const creditDimensions = [
  {
    id: "repayment",
    label: tr("Repayment capacity", "Capacité de remboursement"),
  },
  {
    id: "leverage",
    label: tr("Leverage & solvency", "Endettement et solvabilité"),
  },
  {
    id: "liquidity",
    label: tr("Liquidity", "Liquidité"),
  },
  {
    id: "cashflow",
    label: tr("Cash flow stability", "Stabilité des flux"),
  },
  {
    id: "payment",
    label: tr("Payment behaviour", "Comportement de paiement"),
  },
  {
    id: "exposure",
    label: tr("Debt portfolio", "Portefeuille de dettes"),
  },
] as const;

export const creditFieldLabels: Record<
  CreditField,
  Bilingual
> = {
  ...fieldLabels,

  cfads: tr(
    "Cash flow available for debt service",
    "Flux disponibles pour le service de la dette"
  ),

  scheduledPrincipal: tr(
    "Scheduled principal",
    "Principal contractuel"
  ),

  scheduledInterest: tr(
    "Scheduled interest",
    "Intérêts contractuels"
  ),

  previousCashFlow: tr(
    "Previous operating cash flow",
    "Flux opérationnels précédents"
  ),

  shortTermDebt: tr(
    "Debt due within 12 months",
    "Dette exigible sous 12 mois"
  ),

  variableDebt: tr(
    "Variable-rate debt",
    "Dette à taux variable"
  ),

  largestLender: tr(
    "Largest lender exposure",
    "Exposition au principal prêteur"
  ),

  overdueDebt: tr(
    "Overdue debt",
    "Dette en retard"
  ),

  collateralValue: tr(
    "Eligible collateral value",
    "Valeur des garanties éligibles"
  ),

  securedDebt: tr(
    "Secured debt",
    "Dette garantie"
  ),
};

const balance = tr("Balance sheet", "Bilan");

const income = tr(
  "Income statement",
  "Compte de résultat"
);

const cashflow = tr(
  "Cash flow statement",
  "Tableau des flux de trésorerie"
);

const combined = tr(
  "Financial statements",
  "États financiers"
);

const contracts = tr(
  "Debt contracts & repayment schedules",
  "Contrats et échéanciers de dette"
);

const paymentRecords = tr(
  "Payment records",
  "Historique des paiements"
);

function divide(a: number, b: number, scale = 1) {
  return b > 0 ? (a / b) * scale : null;
}

/* Fictional contractual scenario only. */

export const demoFacilities = [
  {
    id: "FAC-001",
    lender: "A",
    type: tr("Term loan", "Prêt à terme"),
    outstanding: 28.5,
    rate: 5.2,
    variable: false,
    maturity: "2030",
    buckets: [2.25, 8.25, 18],
  },
  {
    id: "FAC-002",
    lender: "B",
    type: tr("Equipment financing", "Financement d'équipement"),
    outstanding: 13.25,
    rate: 5.6,
    variable: false,
    maturity: "2028",
    buckets: [2, 11.25, 0],
  },
  {
    id: "FAC-003",
    lender: "C",
    type: tr("Credit facility", "Ligne de crédit"),
    outstanding: 10,
    rate: 6.1,
    variable: true,
    maturity: "2026",
    buckets: [10, 0, 0],
  },
];

export const demoMaturities = [
  { period: "2026", index: 0 },
  { period: "2027–2028", index: 1 },
  { period: "2029+", index: 2 },
].map(item => ({
  period: item.period,
  amount: demoFacilities.reduce(
    (sum, facility) => sum + facility.buckets[item.index],
    0
  ),
}));

export function getCreditFacts(
  year: string,
  mode: DashboardMode,
  contractual = false
): CreditFacts {
  const facts: CreditFacts = {
    ...getFacts(year, mode),
  };

  if (mode === "full") {
    facts.previousCashFlow = getFacts(
      String(Number(year) - 1),
      mode
    ).operatingCashFlow;
  }

  if (
    mode === "full" &&
    contractual &&
    year === "2025"
  ) {
    Object.assign(facts, {
      cfads: 19.6,
      scheduledPrincipal: 9.45,
      scheduledInterest: 2.85,
      operatingProfit: 21.8,
      interestExpense: 2.85,

      shortTermDebt: demoMaturities[0].amount,

      variableDebt: demoFacilities
        .filter(item => item.variable)
        .reduce((sum, item) => sum + item.outstanding, 0),

      largestLender: Math.max(
        ...demoFacilities.map(item => item.outstanding)
      ),
    });
  }

  return facts;
}

export const creditIndicators: CreditIndicator[] = [
  {
    id: "dscr",
    dimension: "repayment",
    label: tr("Debt service coverage", "Couverture du service de la dette"),
    explanation: tr(
      "Cash available relative to scheduled principal and interest.",
      "Flux disponibles par rapport au principal et aux intérêts contractuels."
    ),
    unit: "ratio",
    fields: ["cfads", "scheduledPrincipal", "scheduledInterest"],
    formula: "CFADS / (Principal + Interest)",
    source: contracts,
    calculate: ([a, b, c]) => divide(a, b + c),
  },
  {
    id: "interest-coverage",
    dimension: "repayment",
    label: tr("Interest coverage", "Couverture des intérêts"),
    explanation: tr(
      "Operating profit relative to interest expense.",
      "Résultat opérationnel rapporté aux charges d'intérêts."
    ),
    unit: "ratio",
    fields: ["operatingProfit", "interestExpense"],
    formula: "EBIT / Interest expense",
    source: income,
    calculate: ([a, b]) => divide(a, b),
  },
  {
    id: "debt-service",
    dimension: "repayment",
    label: tr("Annual debt service", "Service annuel de la dette"),
    explanation: tr(
      "Total scheduled principal and interest.",
      "Total du principal et des intérêts contractuels."
    ),
    unit: "money",
    fields: ["scheduledPrincipal", "scheduledInterest"],
    formula: "Principal + Interest",
    source: contracts,
    calculate: ([a, b]) => a + b,
  },
  {
    id: "repayment-surplus",
    dimension: "repayment",
    label: tr("Debt service surplus", "Excédent après remboursement"),
    explanation: tr(
      "Cash available after scheduled debt service.",
      "Flux disponibles après le service de la dette."
    ),
    unit: "money",
    fields: ["cfads", "scheduledPrincipal", "scheduledInterest"],
    formula: "CFADS − Principal − Interest",
    source: contracts,
    calculate: ([a, b, c]) => a - b - c,
  },
  {
    id: "total-debt",
    dimension: "leverage",
    label: tr("Financial debt", "Dette financière"),
    explanation: tr(
      "Reported interest-bearing debt.",
      "Dette financière portant intérêt."
    ),
    unit: "money",
    fields: ["debt"],
    formula: "Interest-bearing debt",
    source: balance,
    calculate: ([a]) => a,
  },
  {
    id: "debt-equity",
    dimension: "leverage",
    label: tr("Debt-to-equity", "Dette / Capitaux propres"),
    explanation: tr(
      "Financial debt relative to shareholders' equity.",
      "Dette financière rapportée aux capitaux propres."
    ),
    unit: "ratio",
    fields: ["debt", "equity"],
    formula: "Debt / Equity",
    source: balance,
    calculate: ([a, b]) => divide(a, b),
  },
  {
    id: "debt-assets",
    dimension: "leverage",
    label: tr("Debt-to-assets", "Dette / Actif"),
    explanation: tr(
      "Share of reported assets represented by financial debt.",
      "Part de l'actif représentée par la dette financière."
    ),
    unit: "percent",
    fields: ["debt", "assets"],
    formula: "(Debt / Assets) × 100",
    source: balance,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "equity-ratio",
    dimension: "leverage",
    label: tr("Equity ratio", "Ratio d'autonomie financière"),
    explanation: tr(
      "Equity relative to total assets.",
      "Capitaux propres rapportés au total actif."
    ),
    unit: "percent",
    fields: ["equity", "assets"],
    formula: "(Equity / Assets) × 100",
    source: balance,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "current-ratio",
    dimension: "liquidity",
    label: tr("Current ratio", "Liquidité générale"),
    explanation: tr(
      "Current assets relative to current liabilities.",
      "Actifs courants rapportés aux passifs courants."
    ),
    unit: "ratio",
    fields: ["currentAssets", "currentLiabilities"],
    formula: "Current assets / Current liabilities",
    source: balance,
    calculate: ([a, b]) => divide(a, b),
  },
  {
    id: "working-capital",
    dimension: "liquidity",
    label: tr("Working capital", "Fonds de roulement net"),
    explanation: tr(
      "Difference between current assets and current liabilities.",
      "Différence entre actifs courants et passifs courants."
    ),
    unit: "money",
    fields: ["currentAssets", "currentLiabilities"],
    formula: "Current assets − Current liabilities",
    source: balance,
    calculate: ([a, b]) => a - b,
  },
  {
    id: "quick-ratio",
    dimension: "liquidity",
    label: tr("Quick ratio", "Liquidité réduite"),
    explanation: tr(
      "Current assets excluding inventory relative to current liabilities.",
      "Actifs courants hors stocks rapportés aux passifs courants."
    ),
    unit: "ratio",
    fields: ["currentAssets", "inventory", "currentLiabilities"],
    formula: "(Current assets − Inventory) / Current liabilities",
    source: balance,
    calculate: ([a, b, c]) => divide(a - b, c),
  },
  {
    id: "ocf-debt",
    dimension: "cashflow",
    label: tr("Operating cash flow / Debt", "Flux opérationnels / Dette"),
    explanation: tr(
      "Annual operating cash generation relative to financial debt.",
      "Flux opérationnels annuels rapportés à la dette financière."
    ),
    unit: "ratio",
    fields: ["operatingCashFlow", "debt"],
    formula: "Operating cash flow / Debt",
    source: combined,
    calculate: ([a, b]) => divide(a, b),
  },
  {
    id: "ocf-margin",
    dimension: "cashflow",
    label: tr("Operating cash flow margin", "Marge de trésorerie"),
    explanation: tr(
      "Operating cash generated relative to revenue.",
      "Flux opérationnels rapportés au chiffre d'affaires."
    ),
    unit: "percent",
    fields: ["operatingCashFlow", "revenue"],
    formula: "(Operating cash flow / Revenue) × 100",
    source: combined,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "ocf-growth",
    dimension: "cashflow",
    label: tr("Operating cash flow growth", "Croissance des flux opérationnels"),
    explanation: tr(
      "Evolution compared with the previous reporting period.",
      "Évolution par rapport à la période précédente."
    ),
    unit: "percent",
    fields: ["operatingCashFlow", "previousCashFlow"],
    formula: "((Current OCF − Previous OCF) / Previous OCF) × 100",
    source: cashflow,
    calculate: ([a, b]) => divide(a - b, b, 100),
  },
  {
    id: "cash-conversion",
    dimension: "cashflow",
    label: tr("Cash conversion", "Conversion en trésorerie"),
    explanation: tr(
      "Operating cash flow relative to positive net profit.",
      "Flux opérationnels rapportés au résultat net positif."
    ),
    unit: "ratio",
    fields: ["operatingCashFlow", "netProfit"],
    formula: "Operating cash flow / Net profit",
    source: combined,
    calculate: ([a, b]) => divide(a, b),
  },
  {
    id: "net-margin",
    dimension: "cashflow",
    label: tr("Net profit margin", "Marge nette"),
    explanation: tr(
      "Earnings relative to revenue; not a repayment measure.",
      "Résultat rapporté au chiffre d'affaires."
    ),
    unit: "percent",
    fields: ["netProfit", "revenue"],
    formula: "(Net profit / Revenue) × 100",
    source: income,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "overdue-debt",
    dimension: "payment",
    label: tr("Overdue debt", "Dette en retard"),
    explanation: tr(
      "Outstanding contractual payments past their due date.",
      "Paiements contractuels échus et non réglés."
    ),
    unit: "money",
    fields: ["overdueDebt"],
    formula: "Sum of overdue amounts",
    source: paymentRecords,
    calculate: ([a]) => a,
  },
  {
    id: "overdue-share",
    dimension: "payment",
    label: tr("Overdue debt share", "Part de dette en retard"),
    explanation: tr(
      "Overdue debt relative to financial debt.",
      "Dette en retard rapportée à la dette financière."
    ),
    unit: "percent",
    fields: ["overdueDebt", "debt"],
    formula: "(Overdue debt / Financial debt) × 100",
    source: paymentRecords,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "short-term-debt",
    dimension: "exposure",
    label: tr("Short-term debt share", "Part de dette à court terme"),
    explanation: tr(
      "Financial debt due within the next twelve months.",
      "Dette financière exigible dans les douze prochains mois."
    ),
    unit: "percent",
    fields: ["shortTermDebt", "debt"],
    formula: "(Short-term debt / Debt) × 100",
    source: contracts,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "variable-debt",
    dimension: "exposure",
    label: tr("Variable-rate exposure", "Exposition aux taux variables"),
    explanation: tr(
      "Variable-rate debt relative to total financial debt.",
      "Dette à taux variable rapportée à la dette financière."
    ),
    unit: "percent",
    fields: ["variableDebt", "debt"],
    formula: "(Variable-rate debt / Debt) × 100",
    source: contracts,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "lender-concentration",
    dimension: "exposure",
    label: tr("Lender concentration", "Concentration des prêteurs"),
    explanation: tr(
      "Share of debt held by the largest lender.",
      "Part de dette détenue par le principal prêteur."
    ),
    unit: "percent",
    fields: ["largestLender", "debt"],
    formula: "(Largest lender exposure / Debt) × 100",
    source: contracts,
    calculate: ([a, b]) => divide(a, b, 100),
  },
  {
    id: "loan-to-value",
    dimension: "exposure",
    label: tr("Loan-to-value", "Ratio prêt / garantie"),
    explanation: tr(
      "Secured debt relative to eligible collateral value.",
      "Dette garantie rapportée à la valeur des garanties éligibles."
    ),
    unit: "percent",
    fields: ["securedDebt", "collateralValue"],
    formula: "(Secured debt / Eligible collateral value) × 100",
    source: contracts,
    calculate: ([a, b]) => divide(a, b, 100),
  },
];

export const coreCreditIds = [
  "dscr",
  "debt-equity",
  "interest-coverage",
  "current-ratio",
  "total-debt",
  "ocf-debt",
];

export function calculateCreditIndicator(
  indicator: CreditIndicator,
  facts: CreditFacts
): number | null {
  const values = indicator.fields.map(
    field => facts[field]
  );

  if (
    values.some(
      value =>
        value === undefined ||
        !Number.isFinite(value)
    )
  ) {
    return null;
  }

  const result = indicator.calculate(
    values as number[]
  );

  return result !== null && Number.isFinite(result)
    ? result
    : null;
}

export function formatCreditValue(
  value: number | null,
  unit: CreditIndicator["unit"],
  language: Language
) {
  if (value === null) return "—";

  const formatted = new Intl.NumberFormat(
    language === "fr" ? "fr-FR" : "en-GB",
    {
      minimumFractionDigits: unit === "percent" ? 1 : 2,
      maximumFractionDigits: unit === "percent" ? 1 : 2,
    }
  ).format(value);

  if (unit === "ratio") return `${formatted}×`;
  if (unit === "percent") return `${formatted}%`;

  return `${formatted}M MAD`;
}