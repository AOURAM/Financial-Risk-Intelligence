
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  Upload, FileText, FolderOpen, Search,
  CircleCheck, Clock, AlertTriangle,
  ArrowRight, ArrowLeft, ShieldCheck,
  X, Download, Eye
} from "lucide-react";

import DashboardPage from "../dashboard/DashboardPage";

import {
  useCompanyStore,
  demoCompanies
} from "../companies/companyStore";

import "./documents.css";

type Language = "en" | "fr";
type View = "library" | "upload" | "quality";
type Status = "validated" | "pending";

const categories = {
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

type Category = keyof typeof categories;

type FinancialDocument = {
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

type Draft = FinancialDocument & { file: File };

// Temporary frontend storage. No documents are sent
// to a server or saved in localStorage.
let sessionDocuments: FinancialDocument[] = [];

const demoCategories: Category[] = [
  "income", "balance", "cashflow", "trial",
  "debt", "aging", "audit", "notes"
];

const demoDocuments: FinancialDocument[] =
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

const diagnosticRequirements: {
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

function formatSize(bytes: number) {
  return bytes >= 1000000
    ? `${(bytes / 1000000).toFixed(1)} MB`
    : `${Math.round(bytes / 1000)} KB`;
}

function suggestCategory(name: string): Category {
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

function validFile(file: File) {
  return /\.(pdf|xlsx|csv)$/i.test(file.name) && file.size > 0;
}

export default function DocumentsPage() {
  return (
    <DashboardPage
      section="documents"
      renderContent={(language) => (
        <DocumentsWorkspace language={language} />
      )}
    />
  );
}

function DocumentsWorkspace({ language }: { language: Language }) {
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

  return (
    <div className="fri-documents">

      <div className="doc-breadcrumb">
        {t("Workspace", "Espace de travail")} / Documents
      </div>

      <div className="doc-page-header">
        <div>
          <div className="doc-eyebrow">
            {t("Evidence & verification", "Données et vérification")}
          </div>
          <h1>
            {t("Documents & Data Quality", "Documents et qualité des données")}
          </h1>
          <p>
            {t(
              "Organize financial records, review supporting evidence and track diagnostic readiness.",
              "Organisez vos documents financiers, vérifiez les données et suivez la disponibilité des diagnostics."
            )}
          </p>
        </div>

        <button
          className="db-primary-button"
          onClick={openUpload}
        >
          <Upload size={17} />
          {t("Upload documents", "Importer des documents")}
        </button>
      </div>

      {demo && (
        <div className="doc-info">
          <ShieldCheck size={19} />
          <span>
            {t(
              "Fictional demonstration data — not a real company assessment.",
              "Données fictives de démonstration, sans évaluation réelle."
            )}
          </span>
          <Link to="/documents">
            {t("My workspace", "Mon espace")}
          </Link>
        </div>
      )}

      <nav className="doc-tabs" aria-label="Documents">
        {([
          ["library", "Document library", "Bibliothèque"],
          ["upload", "Upload & validate", "Importation et validation"],
          ["quality", "Data quality & readiness", "Qualité et disponibilité"]
        ] as const).map(([id, en, fr]) => (
          <button
            key={id}
            type="button"
            className={view === id ? "doc-tab-active" : ""}
            onClick={() => {
              setView(id);
              setDetail(null);
            }}
          >
            {t(en, fr)}
          </button>
        ))}
      </nav>

      <div className="doc-context">
        <div>
          <span className="doc-small-label">
            {t("Company context", "Entreprise sélectionnée")}
          </span>

          <select
            aria-label={t("Company", "Entreprise")}
            value={company?.id || ""}
            disabled={drafts.length > 0}
            onChange={e => {
              setCompanyId(e.target.value);
              setPeriodFilter("");
              setDetail(null);
            }}
          >
            {!activeCompanies.length && (
              <option value="">
                {t("No company selected", "Aucune entreprise")}
              </option>
            )}
            {activeCompanies.map(c => (
              <option key={c.id} value={c.id}>
                {c.legalName}
              </option>
            ))}
          </select>
        </div>

        {company && (
          <span className="doc-context-meta">
            {company.currency || "—"} · {company.framework || "—"}
          </span>
        )}
      </div>

      {notice && (
        <div className="doc-info" role="status">
          <AlertTriangle size={18} />
          <span>{notice}</span>
          <button
            className="doc-link"
            onClick={() => setNotice("")}
            aria-label={t("Dismiss", "Fermer")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* DOCUMENT LIBRARY */}

      {view === "library" && (
        <>
          <div className="doc-stat-grid">
            {[
              {
                label: t("Documents received", "Documents reçus"),
                value: companyDocuments.length,
                icon: FolderOpen,
                note: t("Available financial records", "Documents disponibles")
              },
              {
                label: t("Validated", "Validés"),
                value: validated,
                icon: CircleCheck,
                note: t("Verified source records", "Documents vérifiés")
              },
              {
                label: t("Pending review", "En attente"),
                value: pending,
                icon: Clock,
                note: t("Awaiting verification", "Vérification requise")
              },
              {
                label: t("Missing core statements", "États financiers manquants"),
                value: selectedPeriod ? missingCore.length : "—",
                icon: AlertTriangle,
                note: selectedPeriod || t("No reporting period", "Aucune période")
              }
            ].map(item => (
              <section className="doc-card doc-stat" key={item.label}>
                <div className="doc-stat-top">
                  <span>{item.label}</span>
                  <item.icon size={19} />
                </div>

                <strong>{item.value}</strong>
                <small>{item.note}</small>
              </section>
            ))}
          </div>

          <section className="doc-card doc-library">
            <div className="doc-section-heading">
              <div>
                <h2>{t("Document library", "Bibliothèque de documents")}</h2>
                <p>
                  {filteredDocuments.length} / {companyDocuments.length}{" "}
                  {t("documents", "documents")}
                </p>
              </div>
            </div>

            <div className="doc-filters">
              <div className="doc-search">
                <Search size={17} />
                <input
                  aria-label={t("Search documents", "Rechercher des documents")}
                  placeholder={t("Search documents...", "Rechercher...")}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                aria-label={t("Document type", "Type de document")}
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
              >
                <option value="">{t("All types", "Tous les types")}</option>
                {(Object.keys(categories) as Category[]).map(key => (
                  <option key={key} value={key}>
                    {categoryLabel(key)}
                  </option>
                ))}
              </select>

              <select
                aria-label={t("Period", "Période")}
                value={periodFilter}
                onChange={e => setPeriodFilter(e.target.value)}
              >
                <option value="">{t("All periods", "Toutes les périodes")}</option>
                {periods.map(period => (
                  <option key={period}>{period}</option>
                ))}
              </select>

              <select
                aria-label={t("Status", "Statut")}
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="">{t("All statuses", "Tous les statuts")}</option>
                <option value="validated">{t("Validated", "Validé")}</option>
                <option value="pending">{t("Pending", "En attente")}</option>
              </select>

              <button
                className="doc-link"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("");
                  setStatusFilter("");
                  setPeriodFilter("");
                }}
              >
                {t("Reset filters", "Réinitialiser")}
              </button>
            </div>

            {filteredDocuments.length ? (
              <div className="doc-table-wrapper">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>{t("Category", "Catégorie")}</th>
                      <th>{t("Period & scope", "Période et périmètre")}</th>
                      <th>{t("Status", "Statut")}</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDocuments.map(document => (
                      <tr key={document.id}>
                        <td>
                          <div className="doc-file">
                            <div className="doc-file-icon">
                              <FileText size={21} />
                            </div>
                            <div>
                              <strong>{document.name}</strong>
                              <small>
                                {formatSize(document.size)} · {document.date}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>{categoryLabel(document.category)}</td>
                        <td>
                          {document.period}
                          <small>
                            {document.currency} ·{" "}
                            {document.scope === "individual"
                              ? t("Individual", "Individuel")
                              : document.scope === "consolidated"
                                ? t("Consolidated", "Consolidé")
                                : t("Unknown", "Inconnu")}
                          </small>
                        </td>
                        <td>{statusBadge(document.status)}</td>
                        <td>
                          <div className="doc-row-actions">
                            <button
                              className="doc-link"
                              onClick={() => setDetail(document)}
                            >
                              <Eye size={15} />
                              {t("Review", "Consulter")}
                            </button>

                            {!demo && (
                              <>
                                <label className="doc-link doc-replace">
                                  {t("Replace", "Remplacer")}
                                  <input
                                    type="file"
                                    accept=".pdf,.xlsx,.csv"
                                    onChange={e => {
                                      replaceDocument(document, e.target.files?.[0]);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>

                                <button
                                  className="doc-remove"
                                  onClick={() => removeDocument(document)}
                                >
                                  {t("Remove", "Supprimer")}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="doc-empty">
                <div className="doc-empty-icon">
                  <FolderOpen size={32} />
                </div>

                <h2>
                  {companyDocuments.length
                    ? t("No matching documents", "Aucun résultat")
                    : t("No financial documents yet", "Aucun document financier")}
                </h2>

                <p>
                  {company
                    ? t(
                        "Add financial statements to begin reviewing your company.",
                        "Ajoutez vos états financiers pour commencer."
                      )
                    : t(
                        "Create a company before adding financial documents.",
                        "Créez une entreprise avant d'ajouter des documents."
                      )}
                </p>

                {company ? (
                  <button
                    className="db-primary-button"
                    onClick={openUpload}
                  >
                    <Upload size={16} />
                    {t("Upload documents", "Importer des documents")}
                  </button>
                ) : (
                  <Link className="db-primary-button" to="/companies">
                    {t("Add a company", "Ajouter une entreprise")}
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}
          </section>

          {company && (
            <section className="doc-card">
              <div className="doc-section-heading">
                <div>
                  <h2>
                    {t("Missing documents & impact", "Documents manquants et impact")}
                  </h2>
                  <p>
                    {t(
                      "Only supported indicators can be calculated.",
                      "Seuls les indicateurs appuyés par des données peuvent être calculés."
                    )}
                  </p>
                </div>
              </div>

              {!selectedPeriod ? (
                <p className="doc-muted">
                  {t("No reporting period available.", "Aucune période disponible.")}
                </p>
              ) : missingCore.length ? (
                missingCore.map(category => (
                  <div className="doc-missing-row" key={category}>
                    <AlertTriangle size={20} />
                    <div>
                      <strong>{categoryLabel(category)}</strong>
                      <small>{selectedPeriod}</small>
                    </div>
                    <button className="doc-link" onClick={openUpload}>
                      {t("Add document", "Ajouter")}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="doc-info">
                  <CircleCheck size={19} />
                  {t(
                    "Core statements are present. Verification is still required.",
                    "Les états principaux sont présents. La vérification reste nécessaire."
                  )}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {/* THREE-STEP UPLOAD WORKFLOW */}

      {view === "upload" && (
        <section className="doc-card doc-upload">
          <h2>
            {t("Upload & intake workflow", "Importation des documents")}
          </h2>

          {demo || !company ? (
            <div className="doc-empty">
              <FolderOpen size={32} />
              <h2>
                {demo
                  ? t("Read-only demonstration", "Démonstration en lecture seule")
                  : t("Select a company first", "Sélectionnez une entreprise")}
              </h2>
              <Link
                className="db-primary-button"
                to={demo ? "/documents" : "/companies"}
              >
                {demo
                  ? t("My workspace", "Mon espace")
                  : t("Manage companies", "Gérer les entreprises")}
              </Link>
            </div>
          ) : (
            <>
              <div className="doc-stepper">
                {[
                  t("File selection", "Sélection"),
                  t("Classification", "Classification"),
                  t("Review & submit", "Vérification et envoi")
                ].map((label, index) => (
                  <div
                    key={label}
                    className={`doc-step ${step >= index + 1 ? "doc-step-active" : ""}`}
                  >
                    <span>
                      {step > index + 1
                        ? <CircleCheck size={17} />
                        : index + 1}
                    </span>
                    {label}
                  </div>
                ))}
              </div>

              {step === 1 && (
                <>
                  <h3>
                    {t("Select financial documents", "Sélectionnez les documents")}
                  </h3>

                  <div
                    className="doc-dropzone"
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => {
                      e.preventDefault();
                      addFiles(Array.from(e.dataTransfer.files));
                    }}
                  >
                    <Upload size={32} />
                    <strong>
                      {t("Drag and drop your files here", "Glissez vos fichiers ici")}
                    </strong>
                    <p>PDF, XLSX, CSV</p>

                    <label className="db-secondary-button doc-file-picker">
                      {t("Browse files", "Parcourir les fichiers")}
                      <input
                        type="file"
                        multiple
                        accept=".pdf,.xlsx,.csv"
                        onChange={e => {
                          addFiles(Array.from(e.target.files || []));
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  <div className="doc-file-list">
                    {drafts.map(document => (
                      <div className="doc-queued-file" key={document.id}>
                        <FileText size={21} />
                        <div>
                          <strong>{document.name}</strong>
                          <small>{formatSize(document.size)}</small>
                        </div>
                        <button
                          className="doc-link"
                          aria-label={t("Remove file", "Retirer le fichier")}
                          onClick={() => setDrafts(
                            previous => previous.filter(d => d.id !== document.id)
                          )}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="doc-info">
                    <ShieldCheck size={19} />
                    {t(
                      "Document categories are suggested from filenames. Company settings come from onboarding and must be confirmed.",
                      "Les catégories sont suggérées à partir des noms de fichiers. Les paramètres de l'entreprise doivent être confirmés."
                    )}
                  </div>

                  {drafts.map(document => (
                    <div className="doc-classification" key={document.id}>
                      <div className="doc-file">
                        <FileText size={23} />
                        <strong>{document.name}</strong>
                      </div>

                      <div className="doc-form-grid">
                        <label>
                          {t("Document category", "Catégorie")}
                          <select
                            value={document.category}
                            onChange={e => updateDraft(document.id, {
                              category: e.target.value as Category
                            })}
                          >
                            {(Object.keys(categories) as Category[]).map(key => (
                              <option value={key} key={key}>
                                {categoryLabel(key)}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label>
                          {t("Reporting period", "Période comptable")} *
                          <input
                            placeholder="FY 2025"
                            value={document.period}
                            onChange={e => updateDraft(document.id, {
                              period: e.target.value
                            })}
                          />
                        </label>

                        <label>
                          {t("Currency", "Devise")} *
                          <input
                            placeholder="MAD, EUR, USD..."
                            value={document.currency}
                            onChange={e => updateDraft(document.id, {
                              currency: e.target.value.toUpperCase()
                            })}
                          />
                        </label>

                        <label>
                          {t("Accounting framework", "Référentiel comptable")} *
                          <input
                            placeholder="CGNC, IFRS..."
                            value={document.framework}
                            onChange={e => updateDraft(document.id, {
                              framework: e.target.value
                            })}
                          />
                        </label>

                        <label>
                          {t("Reporting units", "Unités")} *
                          <select
                            value={document.units}
                            onChange={e => updateDraft(document.id, {
                              units: e.target.value
                            })}
                          >
                            <option value="">{t("Select", "Sélectionner")}</option>
                            <option value="units">{t("Units", "Unités")}</option>
                            <option value="thousands">{t("Thousands", "Milliers")}</option>
                            <option value="millions">Millions</option>
                            <option value="unknown">{t("Unknown", "Inconnu")}</option>
                          </select>
                        </label>

                        <label>
                          {t("Reporting scope", "Périmètre comptable")} *
                          <select
                            value={document.scope}
                            onChange={e => updateDraft(document.id, {
                              scope: e.target.value
                            })}
                          >
                            <option value="">{t("Select", "Sélectionner")}</option>
                            <option value="individual">{t("Individual", "Individuel")}</option>
                            <option value="consolidated">{t("Consolidated", "Consolidé")}</option>
                            <option value="unknown">{t("Unknown", "Inconnu")}</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {step === 3 && (
                <div className="doc-review">
                  <h3>
                    {t("Review document information", "Vérifiez les informations")}
                  </h3>

                  <div className="doc-info">
                    <CircleCheck size={20} />
                    {t(
                      "File format and required metadata checks completed. Financial verification has not been performed.",
                      "Le format et les métadonnées ont été contrôlés. La vérification financière reste à effectuer."
                    )}
                  </div>

                  {drafts.map(document => (
                    <div className="doc-queued-file" key={document.id}>
                      <FileText size={22} />
                      <div>
                        <strong>{document.name}</strong>
                        <small>
                          {categoryLabel(document.category)} ·{" "}
                          {document.period} · {document.currency} ·{" "}
                          {document.framework}
                        </small>
                      </div>
                      {statusBadge("pending")}
                    </div>
                  ))}

                  <label className="doc-confirm">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={e => setConfirmed(e.target.checked)}
                    />
                    {t(
                      "I confirm the declared document information.",
                      "Je confirme les informations déclarées."
                    )}
                  </label>

                  <p className="doc-muted">
                    {t(
                      "This frontend preview retains files only for the current session.",
                      "Cet aperçu conserve les fichiers uniquement pour la session actuelle."
                    )}
                  </p>
                </div>
              )}

              <div className="doc-footer-actions">
                <button
                  className="db-secondary-button"
                  onClick={() => {
                    if (step === 1) setView("library");
                    else setStep(previous => previous - 1);
                  }}
                >
                  <ArrowLeft size={16} />
                  {t("Back", "Retour")}
                </button>

                {step < 3 ? (
                  <button
                    className="db-primary-button"
                    disabled={step === 1 ? !drafts.length : !completeMetadata}
                    onClick={nextStep}
                  >
                    {t("Continue", "Continuer")}
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    className="db-primary-button"
                    disabled={!confirmed || !completeMetadata}
                    onClick={submitDocuments}
                  >
                    {t("Add documents", "Ajouter les documents")}
                    <CircleCheck size={17} />
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* DATA QUALITY & DIAGNOSTIC READINESS */}

      {view === "quality" && (
        <>
          <section className="doc-card">
            <div className="doc-section-heading">
              <div>
                <h2>
                  {t("Data quality & diagnostic readiness", "Qualité et disponibilité des diagnostics")}
                </h2>
                <p>
                  {t(
                    "Review document availability for each diagnostic independently.",
                    "Vérifiez la disponibilité des données pour chaque diagnostic."
                  )}
                </p>
              </div>

              <select
                aria-label={t("Reporting period", "Période")}
                value={selectedPeriod}
                onChange={e => setPeriodFilter(e.target.value)}
              >
                {!periods.length && <option value="">—</option>}
                {periods.map(period => (
                  <option key={period}>{period}</option>
                ))}
              </select>
            </div>

            <div className="doc-quality-summary">
              <div>
                <strong>{companyDocuments.length}</strong>
                <span>{t("Received", "Reçus")}</span>
              </div>
              <div>
                <strong>{validated}</strong>
                <span>{t("Validated", "Validés")}</span>
              </div>
              <div>
                <strong>{pending}</strong>
                <span>{t("Pending", "En attente")}</span>
              </div>
            </div>

            <div className="doc-progress-label">
              <span>{t("Document verification", "Vérification des documents")}</span>
              <strong>
                {companyDocuments.length
                  ? Math.round(validated / companyDocuments.length * 100) + "%"
                  : "—"}
              </strong>
            </div>

            <div className="doc-progress">
              <div style={{
                width: `${companyDocuments.length
                  ? validated / companyDocuments.length * 100 : 0}%`
              }} />
            </div>
          </section>

          <section className="doc-card">
            <h2>{t("Diagnostic evidence", "Données par diagnostic")}</h2>

            <div className="doc-table-wrapper">
              <table className="doc-table doc-quality-table">
                <thead>
                  <tr>
                    <th>Diagnostic</th>
                    <th>{t("Available documents", "Documents disponibles")}</th>
                    <th>{t("Evidence to collect", "Données à collecter")}</th>
                    <th>{t("Evidence status", "Statut des données")}</th>
                    <th>{t("Next action", "Action suivante")}</th>
                  </tr>
                </thead>

                <tbody>
                  {diagnosticRequirements.map(diagnostic => {
                    const available = diagnostic.evidence.filter(category =>
                      periodDocuments.some(d =>
                        d.category === category && d.status === "validated"
                      )
                    );

                    const missing = diagnostic.evidence.filter(category =>
                      !periodDocuments.some(d => d.category === category)
                    );

                    const awaiting = diagnostic.evidence.filter(category =>
                      periodDocuments.some(d => d.category === category) &&
                      !available.includes(category)
                    );

                    return (
                      <tr key={diagnostic.title[0]}>
                        <td>
                          <strong>{t(...diagnostic.title)}</strong>
                        </td>
                        <td>
                          {available.length
                            ? available.map(category => (
                                <div className="doc-evidence-line" key={category}>
                                  <CircleCheck size={14} />
                                  {categoryLabel(category)}
                                </div>
                              ))
                            : "—"}
                        </td>
                        <td>
                          {missing.map(category => (
                            <div className="doc-evidence-missing" key={category}>
                              {categoryLabel(category)}
                            </div>
                          ))}
                          {awaiting.map(category => (
                            <div key={category}>
                              {categoryLabel(category)} ·{" "}
                              {t("Pending", "En attente")}
                            </div>
                          ))}
                          {!missing.length && !awaiting.length && "—"}
                        </td>
                        <td>
                          <span className="doc-status doc-status-pending">
                            {missing.length
                              ? t("Incomplete evidence", "Données incomplètes")
                              : awaiting.length
                                ? t("Awaiting verification", "En attente")
                                : t("Eligibility check required", "Admissibilité à vérifier")}
                          </span>
                        </td>
                        <td>
                          <button
                            className="doc-link"
                            onClick={() => {
                              if (missing.length) openUpload();
                              else {
                                setTypeFilter("");
                                setStatusFilter("");
                                setSearch("");
                                setView("library");
                              }
                            }}
                          >
                            {missing.length
                              ? t("Add evidence", "Ajouter")
                              : t("Review evidence", "Consulter")}
                            <ArrowRight size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="doc-info">
              <ShieldCheck size={19} />
              {t(
                "Document availability does not establish model eligibility or risk conclusions. Verified financial fields and supported methodologies are required.",
                "La disponibilité des documents ne garantit pas l'admissibilité des modèles. Les données vérifiées et les méthodologies applicables restent nécessaires."
              )}
            </div>
          </section>
        </>
      )}

      {/* DOCUMENT DETAILS */}

      {detail && (
        <div className="doc-overlay">
          <section
            className="doc-card doc-detail"
            role="dialog"
            aria-modal="true"
            aria-labelledby="doc-detail-title"
          >
            <div className="doc-section-heading">
              <div>
                <h2 id="doc-detail-title">
                  {t("Document details", "Détails du document")}
                </h2>
                <p>{detail.name}</p>
              </div>
              <button
                className="doc-link"
                aria-label={t("Close", "Fermer")}
                onClick={() => setDetail(null)}
              >
                <X size={22} />
              </button>
            </div>

            {statusBadge(detail.status)}

            <div className="doc-detail-grid">
              {[
                [t("Category", "Catégorie"), categoryLabel(detail.category)],
                [t("Reporting period", "Période"), detail.period],
                [t("Currency", "Devise"), detail.currency],
                [t("Framework", "Référentiel"), detail.framework],
                [t("Size", "Taille"), formatSize(detail.size)],
                [t("Date received", "Date de réception"), detail.date]
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            {fileUrl && /\.pdf$/i.test(detail.name) ? (
              <iframe
                className="doc-preview-frame"
                src={fileUrl}
                title={detail.name}
              />
            ) : (
              <div className="doc-extraction-empty">
                <FileText size={27} />
                <h3>{t("Source document review", "Consultation du document")}</h3>
                <p>
                  {demo
                    ? t("Fictional sample — no original file attached.", "Exemple fictif sans fichier original.")
                    : t("Automated financial extraction is not connected yet.", "L'extraction financière n'est pas encore connectée.")}
                </p>
              </div>
            )}

            <div className="doc-footer-actions">
              <button
                className="db-secondary-button"
                onClick={() => setDetail(null)}
              >
                {t("Close", "Fermer")}
              </button>

              {fileUrl && (
                <a
                  className="db-primary-button"
                  href={fileUrl}
                  download={detail.name}
                >
                  <Download size={16} />
                  {t("Download file", "Télécharger")}
                </a>
              )}
            </div>
          </section>
        </div>
      )}

    </div>
  );
}
