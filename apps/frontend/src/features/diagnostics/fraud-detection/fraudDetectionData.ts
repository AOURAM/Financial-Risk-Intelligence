import { tr, sampleFinancials } from "../../dashboard/dashboardData";

import type {
  Bilingual,
  Language,
  DashboardMode,
} from "../../dashboard/dashboardData";

export type FraudDimension =
  | "statements"
  | "transactions"
  | "revenue"
  | "suppliers"
  | "banking"
  | "controls";

export type ReviewPriority = "high" | "medium" | "quality";

export type ReviewStatus =
  | "open"
  | "review"
  | "resolved";

export type Observation = {
  id: string;
  dimension: FraudDimension;
  signalId: string;
  title: Bilingual;
  date: string;
  amount: number;
  priority: ReviewPriority;
  status: ReviewStatus;
  explanation: Bilingual;
  method: Bilingual;
  evidence: Bilingual;
  alternative: Bilingual;
  recommendation: Bilingual;
  notes: string;
};

export const fraudDimensions = [
  {
    id: "statements",
    label: tr(
      "Statement Integrity",
      "Intégrité des états financiers"
    ),
  },
  {
    id: "transactions",
    label: tr(
      "Transaction Anomalies",
      "Anomalies de transaction"
    ),
  },
  {
    id: "revenue",
    label: tr(
      "Revenue & Expense",
      "Produits et charges"
    ),
  },
  {
    id: "suppliers",
    label: tr(
      "Supplier & Customer",
      "Fournisseurs et clients"
    ),
  },
  {
    id: "banking",
    label: tr(
      "Banking & Cash",
      "Banque et trésorerie"
    ),
  },
  {
    id: "controls",
    label: tr(
      "Internal Control",
      "Contrôle interne"
    ),
  },
] as const;

export type DetectionSignal = {
  id: string;
  dimension: FraudDimension;
  label: Bilingual;
};

export const fraudSignals: DetectionSignal[] = [
  {
    id: "FD-F01",
    dimension: "statements",
    label: tr("Balance sheet identity", "Équilibre du bilan"),
  },
  {
    id: "FD-F02",
    dimension: "statements",
    label: tr("Subtotal inconsistency", "Incohérence des sous-totaux"),
  },
  {
    id: "FD-F03",
    dimension: "statements",
    label: tr("Unusual accruals", "Écarts de régularisation"),
  },
  {
    id: "FD-F04",
    dimension: "statements",
    label: tr("Receivables and revenue divergence", "Écart créances et revenus"),
  },
  {
    id: "FD-F05",
    dimension: "statements",
    label: tr("Inventory and cost divergence", "Écart stocks et coûts"),
  },
  {
    id: "FD-F06",
    dimension: "statements",
    label: tr("Financial restatements", "Retraitements financiers"),
  },

  {
    id: "FD-T01",
    dimension: "transactions",
    label: tr("Potential duplicate payments", "Paiements potentiellement doubles"),
  },
  {
    id: "FD-T02",
    dimension: "transactions",
    label: tr("Unusual transaction amounts", "Montants inhabituels"),
  },
  {
    id: "FD-T03",
    dimension: "transactions",
    label: tr("Unusual transaction frequency", "Fréquence inhabituelle"),
  },
  {
    id: "FD-T04",
    dimension: "transactions",
    label: tr("Unusual transaction timing", "Dates inhabituelles"),
  },
  {
    id: "FD-T05",
    dimension: "transactions",
    label: tr("Reversal patterns", "Schémas de contrepassation"),
  },
  {
    id: "FD-T06",
    dimension: "transactions",
    label: tr("Near-duplicate transactions", "Transactions similaires"),
  },

  {
    id: "FD-R01",
    dimension: "revenue",
    label: tr("Revenue spikes", "Pics de chiffre d'affaires"),
  },
  {
    id: "FD-R02",
    dimension: "revenue",
    label: tr("Margin shifts", "Variations de marge"),
  },
  {
    id: "FD-R03",
    dimension: "revenue",
    label: tr("Period-end revenue concentration", "Concentration des revenus en fin de période"),
  },
  {
    id: "FD-R04",
    dimension: "revenue",
    label: tr("Credit-note activity", "Activité des avoirs"),
  },
  {
    id: "FD-R05",
    dimension: "revenue",
    label: tr("Expense spikes", "Pics de charges"),
  },
  {
    id: "FD-R06",
    dimension: "revenue",
    label: tr("Capitalization changes", "Variations de capitalisation"),
  },

  {
    id: "FD-V01",
    dimension: "suppliers",
    label: tr("Potential duplicate invoices", "Factures potentiellement doubles"),
  },
  {
    id: "FD-V02",
    dimension: "suppliers",
    label: tr("Shared supplier bank accounts", "Comptes bancaires fournisseurs partagés"),
  },
  {
    id: "FD-V03",
    dimension: "suppliers",
    label: tr("New supplier payment concentration", "Concentration des nouveaux fournisseurs"),
  },
  {
    id: "FD-V04",
    dimension: "suppliers",
    label: tr("Supplier concentration", "Concentration fournisseurs"),
  },
  {
    id: "FD-V05",
    dimension: "suppliers",
    label: tr("Master-data changes before payment", "Modification des données avant paiement"),
  },
  {
    id: "FD-V06",
    dimension: "suppliers",
    label: tr("Customer concentration", "Concentration clients"),
  },

  {
    id: "FD-B01",
    dimension: "banking",
    label: tr("Bank reconciliation difference", "Écart de rapprochement bancaire"),
  },
  {
    id: "FD-B02",
    dimension: "banking",
    label: tr("Unmatched bank entries", "Écritures bancaires non rapprochées"),
  },
  {
    id: "FD-B03",
    dimension: "banking",
    label: tr("Unmatched ledger entries", "Écritures comptables non rapprochées"),
  },
  {
    id: "FD-B04",
    dimension: "banking",
    label: tr("Unusual transfers", "Virements inhabituels"),
  },
  {
    id: "FD-B05",
    dimension: "banking",
    label: tr("Cash withdrawal observations", "Observations de retraits"),
  },
  {
    id: "FD-B06",
    dimension: "banking",
    label: tr("Cash balance inconsistency", "Incohérence de trésorerie"),
  },

  {
    id: "FD-I01",
    dimension: "controls",
    label: tr("Missing approvals", "Approbations manquantes"),
  },
  {
    id: "FD-I02",
    dimension: "controls",
    label: tr("Segregation-of-duties observations", "Séparation des fonctions"),
  },
  {
    id: "FD-I03",
    dimension: "controls",
    label: tr("Unusual manual journals", "Écritures manuelles inhabituelles"),
  },
  {
    id: "FD-I04",
    dimension: "controls",
    label: tr("Post-close postings", "Écritures après clôture"),
  },
  {
    id: "FD-I05",
    dimension: "controls",
    label: tr("Privileged master changes", "Modifications privilégiées"),
  },
  {
    id: "FD-I06",
    dimension: "controls",
    label: tr("Missing audit trails", "Pistes d'audit manquantes"),
  },
];

export const priorityLabels = {
  high: tr("High", "Haute"),
  medium: tr("Medium", "Moyenne"),
  quality: tr("Data quality", "Qualité des données"),
};

export const statusLabels = {
  open: tr("Open", "Ouverte"),
  review: tr("Under review", "En cours"),
  resolved: tr("Resolved", "Résolue"),
};

/* -----------------------------------------
   Fictional investigation demonstration
   ----------------------------------------- */

export const demoMonthlyRevenue = [
  10.2, 10.8, 11.2, 11.1,
  11.8, 11.4, 12.1, 11.9,
  12.4, 12.9, 13.0, 19.8,
];

export const decemberShare =
  demoMonthlyRevenue[11] / sampleFinancials.revenue * 100;

export const demoTransactions = [
  ...Array.from({ length: 84 }, (_, index) => ({
    day: (index * 37) % 365 + 1,
    amount: 25000 + (index * 7919) % 118000,
    category: "ordinary" as const,
  })),
  {
    day: 320,
    amount: 184500,
    category: "high" as const,
  },
  {
    day: 322,
    amount: 184500,
    category: "high" as const,
  },
];

export const demoObservations: Observation[] = [
  {
    id: "OBS-2025-014",
    dimension: "transactions",
    signalId: "FD-T01",
    title: tr(
      "Potential duplicate supplier payment",
      "Paiement fournisseur potentiellement double"
    ),
    date: "2025-11-18",
    amount: 184500,
    priority: "high",
    status: "open",
    explanation: tr(
      "Two fictional supplier payments share the same amount and invoice reference.",
      "Deux paiements fournisseurs fictifs partagent le même montant et la même référence de facture."
    ),
    method: tr(
      "Matching supplier, invoice reference and payment amount in the fictional sample.",
      "Correspondance du fournisseur, de la référence de facture et du montant dans l'échantillon fictif."
    ),
    evidence: tr(
      "Fictional ledger records JRN-1182 and JRN-1197; invoice INV-AM-4419.",
      "Écritures fictives JRN-1182 et JRN-1197 ; facture INV-AM-4419."
    ),
    alternative: tr(
      "Separate milestone payments or an incorrectly reused invoice reference.",
      "Paiements par étapes ou réutilisation incorrecte d'une référence de facture."
    ),
    recommendation: tr(
      "Compare both payments with the supplier statement and original invoice.",
      "Comparer les deux paiements avec le relevé fournisseur et la facture originale."
    ),
    notes: "",
  },
  {
    id: "OBS-2025-019",
    dimension: "revenue",
    signalId: "FD-R03",
    title: tr(
      "Period-end revenue concentration",
      "Concentration des revenus en fin de période"
    ),
    date: "2025-12-31",
    amount: 19800000,
    priority: "medium",
    status: "review",
    explanation: tr(
      `December represents ${decemberShare.toFixed(1)}% of fictional annual revenue.`,
      `Décembre représente ${decemberShare.toFixed(1)} % du chiffre d'affaires annuel fictif.`
    ),
    method: tr(
      "Monthly revenue distribution comparison in the fictional scenario.",
      "Comparaison de la répartition mensuelle du chiffre d'affaires fictif."
    ),
    evidence: tr(
      "Fictional monthly sales breakdown and FY 2025 income statement.",
      "Ventilation mensuelle fictive des ventes et compte de résultat 2025."
    ),
    alternative: tr(
      "Seasonal demand or legitimate year-end contract deliveries.",
      "Demande saisonnière ou livraisons contractuelles légitimes en fin d'année."
    ),
    recommendation: tr(
      "Review delivery dates, invoices and revenue recognition records.",
      "Examiner les dates de livraison, les factures et la comptabilisation des revenus."
    ),
    notes: "",
  },
  {
    id: "OBS-2025-023",
    dimension: "banking",
    signalId: "FD-B02",
    title: tr(
      "Unmatched bank transfer",
      "Virement bancaire non rapproché"
    ),
    date: "2025-10-29",
    amount: 92400,
    priority: "medium",
    status: "open",
    explanation: tr(
      "A transfer in the fictional bank extract has no corresponding entry in the supplied sample ledger.",
      "Un virement de l'extrait bancaire fictif ne possède pas d'écriture correspondante dans le grand livre fourni."
    ),
    method: tr(
      "Comparison of selected fictional bank and ledger records.",
      "Comparaison des écritures bancaires et comptables fictives sélectionnées."
    ),
    evidence: tr(
      "Selected fictional bank extract and ledger sample; complete bank statement pending.",
      "Extrait bancaire fictif et échantillon comptable ; relevé bancaire complet en attente."
    ),
    alternative: tr(
      "Posting delay or incomplete reconciliation records.",
      "Retard de comptabilisation ou données de rapprochement incomplètes."
    ),
    recommendation: tr(
      "Obtain the complete bank statement and inspect subsequent postings.",
      "Obtenir le relevé bancaire complet et examiner les écritures ultérieures."
    ),
    notes: "",
  },
  {
    id: "OBS-2025-007",
    dimension: "statements",
    signalId: "FD-F02",
    title: tr(
      "Subtotal rounding variance",
      "Écart d'arrondi d'un sous-total"
    ),
    date: "2025-09-30",
    amount: 12,
    priority: "quality",
    status: "resolved",
    explanation: tr(
      "A fictional subtotal contains a 12 MAD rounding difference.",
      "Un sous-total fictif présente un écart d'arrondi de 12 MAD."
    ),
    method: tr(
      "Comparison of fictional detailed values with a reported subtotal.",
      "Comparaison des valeurs détaillées fictives avec le sous-total déclaré."
    ),
    evidence: tr(
      "Fictional accounting reconciliation example.",
      "Exemple fictif de rapprochement comptable."
    ),
    alternative: tr(
      "Rounding or presentation precision.",
      "Arrondi ou précision de présentation."
    ),
    recommendation: tr(
      "Retain documentation explaining the adjustment.",
      "Conserver les justificatifs de l'ajustement."
    ),
    notes: "Fictional demonstration: documented rounding adjustment.",
  },
];

export const evidenceCategories = [
  tr("Balance sheet", "Bilan"),
  tr("Income statement", "Compte de résultat"),
  tr("Cash flow statement", "Tableau des flux de trésorerie"),
  tr("General ledger", "Grand livre"),
  tr("Journal entries", "Écritures de journal"),
  tr("Invoices and payment records", "Factures et paiements"),
  tr("Bank statements", "Relevés bancaires"),
  tr("Supplier and customer records", "Fiches fournisseurs et clients"),
  tr("Internal approval and audit records", "Approbations et pistes d'audit"),
];

export type EvidenceStatus =
  | "available"
  | "pending"
  | "missing";

export function getEvidence(
  mode: DashboardMode,
  extended: boolean
): EvidenceStatus[] {
  if (mode === "empty") {
    return evidenceCategories.map(() => "missing");
  }

  if (mode === "partial") {
    return [
      "missing",
      "available",
      "missing",
      "missing",
      "missing",
      "missing",
      "missing",
      "missing",
      "missing",
    ];
  }

  return extended
    ? [
        "available",
        "available",
        "available",
        "available",
        "available",
        "available",
        "pending",
        "pending",
        "missing",
      ]
    : [
        "available",
        "available",
        "available",
        "missing",
        "missing",
        "missing",
        "missing",
        "missing",
        "missing",
      ];
}

export function getEvaluatedSignals(
  mode: DashboardMode,
  extended: boolean
): string[] {
  if (mode !== "full") return [];

  const f = sampleFinancials;

  const validBalanceInputs = [
    f.assets,
    f.liabilities,
    f.equity,
  ].every(Number.isFinite);

  const evaluated = validBalanceInputs
    ? ["FD-F01"]
    : [];

  /*
    These additional signal results belong only
    to the predefined fictional investigation.
    They are not results of a production engine.
  */

  if (extended) {
    evaluated.push(
      ...demoObservations.map(item => item.signalId)
    );
  }

  return [...new Set(evaluated)];
}

export function formatMAD(
  value: number,
  language: Language
) {
  return (
    new Intl.NumberFormat(
      language === "fr" ? "fr-FR" : "en-GB",
      {
        maximumFractionDigits: 0,
      }
    ).format(value) + " MAD"
  );
}