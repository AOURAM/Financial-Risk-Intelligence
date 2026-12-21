import { AlertTriangle, CircleCheck, ShieldCheck } from "lucide-react";
import { indicators } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthSummary({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { availableCount, coverage, mode, t, unavailableCount, year } = workspace;

  return (
    <>
<section className="fh-executive">
            <div className="fh-executive-main">
              <div className="fh-executive-copy">
                <div className="fh-eyebrow">
                  {t("Executive financial assessment", "Évaluation financière de synthèse")} · FY {year}
                </div>

                <h2>
                  {mode === "partial"
                    ? t(
                        "Profitability information is available. Further evidence is needed.",
                        "Les données de rentabilité sont disponibles. Des pièces complémentaires sont nécessaires."
                      )
                    : t(
                        "Understand performance, liquidity and financial structure.",
                        "Comprenez la performance, la liquidité et la structure financière."
                      )}
                </h2>

                <p>
                  {t(
                    "Review the available indicators for this reporting period. Conclusions remain limited to the supplied demonstration inputs.",
                    "Consultez les indicateurs disponibles pour cette période. Les conclusions restent limitées aux données de démonstration."
                  )}
                </p>
              </div>

              <div className="fh-executive-coverage">
                <span>{t("Assessment coverage", "Couverture de l'évaluation")}</span>

                <div className="fh-coverage-value">
                  {availableCount}
                  <small> / {indicators.length}</small>
                </div>

                <span>
                  {t("Preview indicators calculable", "Indicateurs de démonstration calculables")}
                </span>

                <div className="fh-coverage-track">
                  <div style={{ width: `${coverage}%` }} />
                </div>
              </div>
            </div>

            <div className="fh-executive-bottom">
              <div>
                <CircleCheck size={19} />
                <strong>{t("Available indicators", "Indicateurs disponibles")}</strong>
                <p>
                  {availableCount}{" "}
                  {t(
                    "indicators have the required sample inputs.",
                    "indicateurs disposent des données nécessaires."
                  )}
                </p>
              </div>

              <div>
                <AlertTriangle size={19} />
                <strong>{t("Areas to review", "Points à examiner")}</strong>
                <p>
                  {t(
                    "Review period changes and the underlying calculation inputs.",
                    "Examinez les évolutions et les données de calcul."
                  )}
                </p>
              </div>

              <div>
                <ShieldCheck size={19} />
                <strong>{t("Evidence limitations", "Limites des données")}</strong>
                <p>
                  {unavailableCount}{" "}
                  {t(
                    "indicators cannot be calculated from this sample.",
                    "indicateurs ne peuvent pas être calculés."
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* PARTIAL DATA NOTICE */}

          {mode === "partial" && (
            <div className="fh-warning-banner">
              <AlertTriangle size={20} />
              <div>
                <strong>
                  {t("Partial financial information", "Informations financières partielles")}
                </strong>
                <p>
                  {t(
                    "Only sample income statement information is available. Other indicators remain unavailable rather than estimated.",
                    "Seules les données du compte de résultat sont disponibles. Les autres indicateurs restent indisponibles."
                  )}
                </p>
              </div>
            </div>
          )}
    </>
  );
}
