import { ArrowRight, FileText, X } from "lucide-react";
import { fieldLabels, calculateIndicator, formatValue, formatChange } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthIndicators({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { detail, evidenceRef, facts, indicatorValue, language, missingReason, openDetails, previousFacts, setDetail, t, tableIndicators, year } = workspace;

  return (
    <>
<section
            className="fh-card"
            id="fh-indicator-table"
          >
            <div className="fh-card-heading">
              <h2>
                {t("Detailed financial indicators", "Indicateurs financiers détaillés")}
              </h2>
              <p>
                {t(
                  "Select an indicator to inspect its inputs and calculation.",
                  "Sélectionnez un indicateur pour consulter son calcul."
                )}
              </p>
            </div>

            <div className="fh-table-wrapper">
              <table className="fh-table">
                <thead>
                  <tr>
                    <th>{t("Indicator", "Indicateur")}</th>
                    <th>FY {year}</th>
                    <th>FY {Number(year) - 1}</th>
                    <th>Variation</th>
                    <th>{t("Status", "Statut")}</th>
                    <th>{t("Evidence", "Justificatifs")}</th>
                  </tr>
                </thead>

                <tbody>
                  {tableIndicators.map(indicator => {
                    const value = indicatorValue(indicator);

                    const previous = calculateIndicator(
                      indicator,
                      previousFacts
                    );

                    return (
                      <tr key={indicator.id}>
                        <td>
                          <strong>{indicator.label[language]}</strong>
                          <small>{indicator.source[language]}</small>
                        </td>

                        <td>
                          {formatValue(value, indicator.unit, language)}
                        </td>

                        <td>
                          {formatValue(previous, indicator.unit, language)}
                        </td>

                        <td>
                          {formatChange(value, previous, indicator.unit, language)}
                        </td>

                        <td>
                          <span className={`fh-status ${
                            value === null
                              ? "fh-status-warning"
                              : "fh-status-ready"
                          }`}>
                            {value === null
                              ? t("Unavailable", "Indisponible")
                              : t("Calculable · Demo", "Calculable · Démo")}
                          </span>
                        </td>

                        <td>
                          <button
                            className="fh-link"
                            onClick={() => openDetails(indicator)}
                          >
                            {t("View calculation", "Voir le calcul")}
                            <ArrowRight size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* CALCULATION DETAILS */}

          {detail && (
            <section
              className="fh-card fh-evidence-panel"
              ref={evidenceRef}
              tabIndex={-1}
              aria-labelledby="fh-evidence-title"
            >
              <div className="fh-card-heading fh-heading-row">
                <div>
                  <div className="fh-eyebrow">
                    {t("Calculation & source evidence", "Calcul et justificatifs")}
                  </div>

                  <h2 id="fh-evidence-title">
                    {detail.label[language]}
                  </h2>
                </div>

                <button
                  aria-label={t("Close details", "Fermer les détails")}
                  className="fh-icon-button"
                  onClick={() => setDetail(null)}
                >
                  <X size={21} />
                </button>
              </div>

              <div className="fh-evidence-value">
                <strong>
                  {formatValue(
                    indicatorValue(detail),
                    detail.unit,
                    language
                  )}
                </strong>
                <span className="fh-status">
                  {t("Fictional demonstration", "Démonstration fictive")}
                </span>
              </div>

              <div className="fh-evidence-grid">
                <div>
                  <h3>{t("Definition", "Définition")}</h3>
                  <p>{detail.explanation[language]}</p>

                  <h3>{t("Mathematical formula", "Formule mathématique")}</h3>

                  <div className="fh-formula">
                    {detail.formula}
                  </div>

                  <h3>{t("Methodological limitations", "Limites méthodologiques")}</h3>

                  <p>
                    {indicatorValue(detail) === null
                      ? missingReason(detail)
                      : t(
                          "Interpretation requires compatible periods, accounting scope and verified financial inputs.",
                          "L'interprétation nécessite des périodes, périmètres et données financières compatibles."
                        )}
                  </p>
                </div>

                <div>
                  <h3>{t("Calculation inputs", "Données de calcul")}</h3>

                  <div className="fh-source-list">
                    {detail.fields.map(field => (
                      <div className="fh-source-row" key={field}>
                        <span>{fieldLabels[field][language]}</span>

                        <strong>
                          {formatValue(
                            facts[field] ?? null,
                            "money",
                            language
                          )}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="fh-source-note">
                    <FileText size={17} />

                    <div>
                      <strong>
                        {t("Required source documents", "Documents sources requis")}
                      </strong>
                      <p>{detail.source[language]}</p>

                      <small>
                        {t(
                          "Original source pages and verification records are not connected in demo mode.",
                          "Les pages sources et enregistrements de validation ne sont pas connectés."
                        )}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}
    </>
  );
}
