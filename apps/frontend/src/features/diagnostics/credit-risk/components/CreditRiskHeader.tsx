import { Link } from "react-router-dom";
import { ArrowRight, Info, Upload } from "lucide-react";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskHeader({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { companyName, contractual, currency, extended, isDemo, mode, setDetail, setSelectedYear, t, toggleContractual, uploadPath, year, years } = workspace;

  return (
    <>
<div className="fh-breadcrumb">
        {t(
          "Workspace / Diagnostics / Credit Risk",
          "Espace de travail / Diagnostics / Risque de crédit"
        )}
      </div>

      <header className="fh-page-header">

        <div>
          <h1>
            {t("Credit Risk", "Risque de crédit")}
          </h1>

          <p className="cr-page-description">
            {t(
              "Understand financial obligations, repayment capacity and credit exposure.",
              "Comprendre les obligations financières, la capacité de remboursement et l'exposition au crédit."
            )}
          </p>

          <div className="fh-context">
            <strong>{companyName}</strong>
            <span>{isDemo ? `FY ${year}` : "—"}</span>
            <span>{currency}</span>
          </div>
        </div>

        <div className="fh-header-actions">

          {isDemo && (
            <select
              aria-label={t("Reporting year", "Exercice")}
              value={year}
              onChange={event => {
                setSelectedYear(event.target.value);
                setDetail(null);
              }}
            >
              {years.map(item => (
                <option key={item} value={item}>
                  FY {item}
                </option>
              ))}
            </select>
          )}

          <Link
            to={uploadPath}
            className="db-primary-button"
          >
            <Upload size={16} />
            {t("Upload documents", "Importer des documents")}
          </Link>

        </div>
      </header>

      {/* Demo identification */}

      {isDemo && (
        <div className="fh-demo-banner cr-demo-banner">
          <Info size={17} />

          <span>
            {extended
              ? t(
                  "Fictional financial and contractual demonstration.",
                  "Démonstration financière et contractuelle fictive."
                )
              : t(
                  "Fictional data — not a real credit assessment.",
                  "Données fictives — aucune évaluation réelle du crédit."
                )}
          </span>

          {mode === "full" && (
            <button
              type="button"
              className="fh-link"
              onClick={toggleContractual}
            >
              {contractual
                ? t(
                    "Financial statements only",
                    "États financiers uniquement"
                  )
                : t(
                    "Explore contractual demo",
                    "Explorer la démo contractuelle"
                  )}
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
