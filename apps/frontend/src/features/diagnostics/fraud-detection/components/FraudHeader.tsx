import { Link } from "react-router-dom";
import { ArrowRight, Info, ShieldCheck, Upload } from "lucide-react";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudHeader({ workspace }: { workspace: FraudWorkspaceState }) {
  const { companyName, extended, isDemo, mode, t, toggleExtended, uploadPath } = workspace;

  return (
    <>
<div className="fh-breadcrumb">
        {t(
          "Workspace / Diagnostics / Fraud & Anomaly Review",
          "Espace de travail / Diagnostics / Fraudes et anomalies"
        )}
      </div>

      <header className="fh-page-header">

        <div>

          <h1>
            {t(
              "Fraud & Anomaly Review",
              "Analyse des fraudes et des anomalies"
            )}
          </h1>

          <p className="fd-subtitle">
            {t(
              "Identify unusual financial activity, investigate inconsistencies and understand the supporting evidence.",
              "Identifiez les activités financières inhabituelles, examinez les incohérences et comprenez les justificatifs."
            )}
          </p>

          <div className="fh-context">

            <strong>{companyName}</strong>

            {isDemo && (
              <>
                <span>FY 2025</span>
                <span>MAD</span>
                <span>CGNC</span>
              </>
            )}

          </div>
        </div>

        <div className="fh-header-actions">

          <a
            href="#fd-evidence"
            className="db-secondary-button"
          >
            <ShieldCheck size={16} />
            {t("Review evidence", "Examiner les preuves")}
          </a>

          <Link
            to={uploadPath}
            className="db-primary-button"
          >
            <Upload size={16} />
            {t("Upload documents", "Importer")}
          </Link>

        </div>
      </header>

      {/* DEMONSTRATION STATE */}

      {isDemo && (
        <div className="fh-demo-banner fd-demo-banner">

          <Info size={17} />

          <span>
            {extended
              ? t(
                  "Extended fictional transaction demonstration",
                  "Démonstration fictive étendue"
                )
              : t(
                  "Fictional financial statements demonstration",
                  "Démonstration fictive des états financiers"
                )}
          </span>

          {mode === "full" && (
            <button
              type="button"
              className="fh-link"
              onClick={toggleExtended}
            >
              {extended
                ? t("Statements only", "États financiers seuls")
                : t("Explore transaction demo", "Explorer la démo des transactions")}

              <ArrowRight size={14} />

            </button>
          )}

        </div>
      )}
    </>
  );
}
