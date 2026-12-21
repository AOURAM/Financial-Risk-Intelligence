import { FileText, Info } from "lucide-react";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthHeader({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { company, companyName, currency, framework, isDemo, language, selectedDimension, setDetail, setSelectedYear, t, year, years } = workspace;

  return (
    <>
<div className="fh-breadcrumb">
        {t("Diagnostics", "Diagnostics")} /{" "}
        {t("Financial Health", "Santé financière")}
        {selectedDimension && ` / ${selectedDimension.label[language]}`}
      </div>

      <div className="fh-page-header">
        <div>
          <h1>{t("Financial Health", "Santé financière")}</h1>

          <div className="fh-context">
            <strong>{companyName}</strong>

            <span>{isDemo ? `FY ${year}` : company?.latestPeriod || "—"}</span>

            <span>{currency}</span>
            <span>{framework}</span>

            <span>
              {isDemo
                ? t("Individual statements", "Comptes individuels")
                : company?.scope === "individual"
                  ? t("Individual statements", "Comptes individuels")
                  : company?.scope === "consolidated"
                    ? t("Consolidated", "Consolidé")
                    : "—"}
            </span>
          </div>
        </div>

        <div className="fh-header-actions">
          {isDemo && (
            <select
              value={year}
              aria-label={t("Reporting period", "Période comptable")}
              onChange={e => {
                setSelectedYear(e.target.value);
                setDetail(null);
              }}
            >
              {years.map(item => (
                <option key={item} value={item}>
                  {t("FY", "Exercice")} {item}
                </option>
              ))}
            </select>
          )}

          {isDemo && (
            <a
              className="db-primary-button"
              href="#fh-indicator-table"
            >
              <FileText size={16} />
              {t("View assessment", "Voir l'évaluation")}
            </a>
          )}
        </div>
      </div>

      {isDemo && (
        <div className="fh-demo-banner">
          <Info size={17} />
          {t(
            "Fictional demonstration data — not a real financial assessment.",
            "Données fictives — il ne s'agit pas d'une évaluation réelle."
          )}
        </div>
      )}
    </>
  );
}
