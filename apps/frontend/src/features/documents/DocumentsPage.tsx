
import { Link } from "react-router-dom";
import { Upload, AlertTriangle, ShieldCheck, X } from "lucide-react";
import DashboardPage from "../dashboard/DashboardPage";

import "./documents.css";
import { useDocumentsWorkspace } from "./useDocumentsWorkspace";

import DocumentDetails from "./components/DocumentDetails";
import DocumentQuality from "./components/DocumentQuality";
import DocumentUpload from "./components/DocumentUpload";
import DocumentLibrary from "./components/DocumentLibrary";

function DocumentsWorkspace({ language }: { language: "en" | "fr" }) {
 const context = useDocumentsWorkspace({ language });
 const { activeCompanies, company, demo, drafts, notice, openUpload, setCompanyId, setDetail, setNotice, setPeriodFilter, setView, t, view } = context;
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

      <DocumentLibrary context={context} />

      {/* THREE-STEP UPLOAD WORKFLOW */}

      <DocumentUpload context={context} />

      {/* DATA QUALITY & DIAGNOSTIC READINESS */}

      <DocumentQuality context={context} />

      {/* DOCUMENT DETAILS */}

      <DocumentDetails context={context} />

    </div>
  );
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
