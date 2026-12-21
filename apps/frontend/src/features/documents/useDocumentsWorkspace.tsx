import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useCompanyStore, demoCompanies } from "../companies/companyStore";
import "./documents.css";

export type Language = "en" | "fr";

export type View = "library" | "upload" | "quality";

export type Status = "validated" | "pending";

export const categories = {
  income: ["Income statement", "Compte de résultat"],
  balance: ["Balance sheet", "Bilan"],
  cashflow: ["Cash flow statement", "Tableau des flux de trésorerie"],
  trial: ["Trial balance", "Balance comptable"],
  ledger: ["General ledger", "Grand livre"],
  bank: ["Bank statement", "Relevé bancaire"],
  aging: ["Aging schedule", "Balance âgée"],
  debt: ["Debt schedule", "Échéancier des dettes"],
  tax: ["Tax filing", "Déclaration fiscale"],
  audit: ["Audit report", "Rapport d'audit"],
  management: ["Management accounts", "Comptes de gestion"],
  notes: ["Financial notes", "Annexes financières"],
  other: ["Other document", "Autre document"]
} as const;

export type Category = keyof typeof categories;

export type FinancialDocument = {
  id: string;
  name: string;
  companyId: string;
  category: Category;
  period: string;
  currency: string;
  framework: string;
  scope: string;
  units: string;
  size: number;
  date: string;
  status: Status;
  file?: File;
};

export type Draft = FinancialDocument & { file: File };

export let sessionDocuments: FinancialDocument[] = [];

export const demoCategories: Category[] = [
  "income", "balance", "cashflow", "trial",
  "debt", "aging", "audit", "notes"
];

export const demoDocuments: FinancialDocument[] =
  demoCategories.map((category, index) => ({
    id: `demo-document-${index}`,
    name: `Atlas_FY2025_${category}.${index === 3 ? "xlsx" : "pdf"}`,
    companyId: "demo-atlas",
    category,
    period: "FY 2025",
    currency: "MAD",
    framework: "CGNC",
    scope: "individual",
    units: "millions",
    size: 240000 + index * 98000,
    date: "2026-12-18",
    status: index === 2 || index === 3
      ? "pending" : "validated"
  }));

export const diagnosticRequirements: {
  title: [string, string];
  evidence: Category[];
}[] = [
  {
    title: ["Financial Health", "Santé financière"],
    evidence: ["income", "balance"]
  },
  {
    title: ["Credit Risk", "Risque de crédit"],
    evidence: ["income", "balance", "debt", "aging"]
  },
  {
    title: ["Fraud & Anomaly Review", "Fraude et anomalies"],
    evidence: ["trial", "ledger"]
  },
  {
    title: ["Cash Flow Intelligence", "Analyse des flux de trésorerie"],
    evidence: ["cashflow", "bank"]
  },
  {
    title: ["Bankruptcy Risk", "Risque de faillite"],
    evidence: ["income", "balance", "notes"]
  }
];

export function formatSize(bytes: number) {
  return bytes >= 1000000
    ? `${(bytes / 1000000).toFixed(1)} MB`
    : `${Math.round(bytes / 1000)} KB`;
}

export function suggestCategory(name: string): Category {
  const value = name.toLowerCase();

  if (/cash.?flow|trésorerie|tresorerie/.test(value)) return "cashflow";
  if (/balance.?sheet|bilan/.test(value)) return "balance";
  if (/income|resultat|résultat|profit|p&l/.test(value)) return "income";
  if (/trial|balance.?comptable/.test(value)) return "trial";
  if (/ledger|grand.?livre/.test(value)) return "ledger";
  if (/bank|banque|bancaire/.test(value)) return "bank";
  if (/aging|agée|agee/.test(value)) return "aging";
  if (/debt|loan|dette/.test(value)) return "debt";
  return "other";
}

export function validFile(file: File) {
  return /\.(pdf|xlsx|csv)$/i.test(file.name) && file.size > 0;
}

export function useDocumentsWorkspace({ language }: { language: Language }) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const categoryLabel = (category: Category) =>
    categories[category][language === "en" ? 0 : 1];

  const [params, setParams] = useSearchParams();

  const demo = params.get("preview") === "full";

  const { companies, selectedCompanyId } = useCompanyStore();

  const activeCompanies = demo
    ? demoCompanies.filter(c => c.id === "demo-atlas")
    : companies.filter(c => c.status === "active");

  const [companyId, setCompanyId] = useState(
    params.get("company") || selectedCompanyId || ""
  );

  const company =
    activeCompanies.find(c => c.id === companyId)
    || activeCompanies[0];

  const [documents, setDocuments] =
    useState<FinancialDocument[]>(() => [...sessionDocuments]);

  const [view, setView] = useState<View>("library");
  const [step, setStep] = useState(1);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [confirmed, setConfirmed] = useState(false);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [notice, setNotice] = useState("");
  const [detail, setDetail] =
    useState<FinancialDocument | null>(null);

  const [fileUrl, setFileUrl] = useState("");

  useEffect(() => {
    if (params.get("upload") === "1") {
      setView("upload");
      setStep(1);

      const next = new URLSearchParams(params);
      next.delete("upload");
      setParams(next, { replace: true });
    }
  }, [params, setParams]);

  useEffect(() => {
    if (!detail?.file) {
      setFileUrl("");
      return;
    }

    const url = URL.createObjectURL(detail.file);
    setFileUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [detail]);

  const companyDocuments = (demo ? demoDocuments : documents)
    .filter(d => d.companyId === company?.id);

  const validated = companyDocuments.filter(
    d => d.status === "validated"
  ).length;

  const pending = companyDocuments.length - validated;

  const periods = [
    ...new Set(companyDocuments.map(d => d.period))
  ];

  const selectedPeriod = periodFilter || periods[0] || "";

  const periodDocuments = companyDocuments.filter(
    d => d.period === selectedPeriod
  );

  const missingCore = (
    ["income", "balance", "cashflow"] as Category[]
  ).filter(category =>
    !periodDocuments.some(d => d.category === category)
  );

  const filteredDocuments = companyDocuments.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) &&
    (!typeFilter || d.category === typeFilter) &&
    (!periodFilter || d.period === periodFilter) &&
    (!statusFilter || d.status === statusFilter)
  );

  function publish(next: FinancialDocument[]) {
    sessionDocuments = next;
    setDocuments(next);
  }

  function openUpload() {
    setDetail(null);
    setNotice("");
    setView("upload");
    setStep(1);
    setConfirmed(false);
  }

  function addFiles(files: File[]) {
    if (!company || demo) return;

    const accepted: Draft[] = [];
    const rejected: string[] = [];

    for (const file of files) {
      const duplicate = [...drafts, ...accepted].some(
        d => d.name === file.name && d.size === file.size
      );

      if (!validFile(file) || duplicate) {
        rejected.push(file.name);
        continue;
      }

      accepted.push({
        id: crypto.randomUUID(),
        name: file.name,
        companyId: company.id,
        category: suggestCategory(file.name),
        period: "",
        currency: company.currencyOther || company.currency || "",
        framework: company.frameworkOther || company.framework || "",
        scope: company.scope || "",
        units: company.units || "",
        size: file.size,
        date: new Date().toISOString().slice(0, 10),
        status: "pending",
        file
      });
    }

    setDrafts(previous => [...previous, ...accepted]);
    setConfirmed(false);

    setNotice(rejected.length
      ? `${t("Rejected files", "Fichiers refusés")}: ${rejected.join(", ")}`
      : "");
  }

  function updateDraft(id: string, changes: Partial<Draft>) {
    setDrafts(previous =>
      previous.map(d => d.id === id ? { ...d, ...changes } : d)
    );
    setConfirmed(false);
  }

  const completeMetadata =
    drafts.length > 0 &&
    drafts.every(d =>
      d.period.trim() &&
      d.currency.trim() &&
      d.framework.trim() &&
      d.scope &&
      d.units
    );

  function nextStep() {
    if (step === 1 && drafts.length) {
      setStep(2);
    } else if (step === 2 && completeMetadata) {
      setStep(3);
    }
  }

  function submitDocuments() {
    if (!completeMetadata || !confirmed || demo || !company) return;

    const duplicate = drafts.some(d =>
      documents.some(existing =>
        existing.companyId === d.companyId &&
        existing.name === d.name &&
        existing.period === d.period.trim() &&
        existing.size === d.size
      )
    );

    if (duplicate) {
      setNotice(t(
        "A matching document already exists. Remove or replace the existing record.",
        "Un document identique existe déjà. Supprimez ou remplacez le document."
      ));
      return;
    }

    publish([
      ...documents,
      ...drafts.map(d => ({ ...d, period: d.period.trim() }))
    ]);

    setDrafts([]);
    setConfirmed(false);
    setStep(1);
    setView("library");
    setNotice(t(
      "Documents added to this session. Extraction and verification are pending.",
      "Documents ajoutés à cette session. Extraction et vérification en attente."
    ));
  }

  function removeDocument(document: FinancialDocument) {
    if (demo) return;

    if (window.confirm(t(
      `Remove ${document.name}?`,
      `Supprimer ${document.name} ?`
    ))) {
      publish(documents.filter(d => d.id !== document.id));
      setDetail(null);
    }
  }

  function replaceDocument(document: FinancialDocument, file?: File) {
    if (demo || !file) return;

    if (!validFile(file)) {
      setNotice(t("Invalid file.", "Fichier invalide."));
      return;
    }

    if (!window.confirm(t(
      "Replace this file and reset its validation status?",
      "Remplacer ce fichier et réinitialiser sa validation ?"
    ))) return;

    publish(documents.map(d =>
      d.id === document.id
        ? {
            ...d,
            name: file.name,
            size: file.size,
            file,
            date: new Date().toISOString().slice(0, 10),
            status: "pending"
          }
        : d
    ));

    setDetail(null);
  }

  function statusBadge(status: Status) {
    return (
      <span className={`doc-status doc-status-${status}`}>
        <span />
        {status === "validated"
          ? t("Validated", "Validé")
          : t("Pending review", "En attente")}
      </span>
    );
  }

  
 return { activeCompanies, addFiles, categoryLabel, company, companyDocuments, completeMetadata, confirmed, demo, detail, drafts, fileUrl, filteredDocuments, missingCore, nextStep, notice, openUpload, pending, periodDocuments, periodFilter, periods, removeDocument, replaceDocument, search, selectedPeriod, setCompanyId, setConfirmed, setDetail, setDrafts, setNotice, setPeriodFilter, setSearch, setStatusFilter, setStep, setTypeFilter, setView, statusBadge, statusFilter, step, submitDocuments, t, typeFilter, updateDraft, validated, view };
}
export type WorkspaceContext = ReturnType<typeof useDocumentsWorkspace>;
