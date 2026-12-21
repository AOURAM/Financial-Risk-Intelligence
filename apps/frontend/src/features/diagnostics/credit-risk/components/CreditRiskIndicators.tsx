import { ArrowRight, Info, X } from "lucide-react";
import { creditIndicators, creditFieldLabels, formatCreditValue } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskIndicators({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { detail, dimension, evidenceRef, facts, language, missingReason, money, setDetail, t, valueOf, visibleIndicators, year } = workspace;

  return (
    <>
<section
            id="cr-assessment"
            className="fh-card"
          >

            <div className="fh-card-heading">
              <h2>
                {t("Credit assessment details", "Détails de l'évaluation")}
              </h2>

              <p>
                {t(
                  "Review available indicators, calculation methods and missing evidence.",
                  "Consultez les indicateurs, les méthodes de calcul et les données manquantes."
                )}
              </p>
            </div>

            <div className="fh-table-wrapper">

              <table className="fh-table">

                <thead>
                  <tr>
                    <th>{t("Indicator", "Indicateur")}</th>
                    <th>{t("Value", "Valeur")}</th>
                    <th>{t("Availability", "Disponibilité")}</th>
                    <th>{t("Evidence", "Justificatifs")}</th>
                    <th>{t("Calculation", "Calcul")}</th>
                  </tr>
                </thead>

                <tbody>

                  {(dimension === "overview"
                    ? creditIndicators
                    : visibleIndicators
                  ).map(indicator => {
                    const value = valueOf(indicator);

                    return (
                      <tr key={indicator.id}>

                        <td>
                          <strong>
                            {indicator.label[language]}
                          </strong>
                        </td>

                        <td>
                          {formatCreditValue(
                            value,
                            indicator.unit,
                            language
                          )}
                        </td>

                        <td>
                          <span
                            className={`fh-status ${
                              value === null
                                ? "fh-status-warning"
                                : "fh-status-ready"
                            }`}
                          >
                            {value === null
                              ? t("Unavailable", "Indisponible")
                              : t("Calculable", "Calculable")}
                          </span>
                        </td>

                        <td>{indicator.source[language]}</td>

                        <td>
                          <button
                            type="button"
                            className="fh-link"
                            onClick={() => setDetail(indicator)}
                          >
                            {t("Details", "Détails")}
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

          {/* Explainable calculation evidence */}

          {detail && (
            <section
              ref={evidenceRef}
              tabIndex={-1}
              className="fh-card fh-evidence-panel"
            >

              <div className="fh-heading-row">

                <div>
                  <div className="fh-eyebrow">
                    {t("Calculation evidence", "Justificatifs du calcul")}
                  </div>

                  <h2>{detail.label[language]}</h2>
                </div>

                <button
                  className="fh-icon-button"
                  type="button"
                  aria-label={t("Close details", "Fermer")}
                  onClick={() => setDetail(null)}
                >
                  <X size={18} />
                </button>

              </div>

              <div className="fh-evidence-value">
                <strong>
                  {formatCreditValue(
                    valueOf(detail),
                    detail.unit,
                    language
                  )}
                </strong>
              </div>

              <div className="fh-evidence-grid">

                <div>
                  <h3>
                    {t("What this indicator measures", "Interprétation")}
                  </h3>

                  <p>{detail.explanation[language]}</p>

                  <h3>{t("Formula", "Formule")}</h3>

                  <div className="fh-formula">
                    {detail.formula}
                  </div>
                </div>

                <div>
                  <h3>{t("Required inputs", "Données requises")}</h3>

                  <div className="fh-source-list">
                    {detail.fields.map(field => (
                      <div
                        className="fh-source-row"
                        key={field}
                      >
                        <span>
                          {creditFieldLabels[field][language]}
                        </span>

                        <strong>{money(facts[field])}</strong>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              <div className="fh-source-note">
                <Info size={19} />

                <div>

                  <strong>
                    {valueOf(detail) === null
                      ? t("Missing evidence", "Justificatifs manquants")
                      : t("Fictional source data", "Données sources fictives")}
                  </strong>

                  <p>
                    {valueOf(detail) === null
                      ? missingReason(detail)
                      : `${detail.source[language]} · FY ${year}`}
                  </p>

                </div>
              </div>

            </section>
          )}
    </>
  );
}
