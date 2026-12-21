import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Info, Wallet, TrendingUp } from "lucide-react";
import { indicators, formatValue } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthReadiness({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { availableCount, coverage, documentsPath, facts, language, mode, t, unavailableCount } = workspace;

  return (
    <>
<div className="fh-bottom-grid">
            <section className="fh-card">
              <div className="fh-card-heading">
                <h2>
                  {t("Financial observations", "Observations financières")}
                </h2>
                <p>
                  {t("Evidence-based observations", "Observations appuyées par les données")}
                </p>
              </div>

              {facts.revenue !== undefined &&
               facts.previousRevenue !== undefined &&
               facts.previousRevenue > 0 && (
                <div className="fh-observation">
                  <TrendingUp size={20} />

                  <div>
                    <strong>
                      {t("Revenue movement", "Évolution du chiffre d'affaires")}
                    </strong>

                    <p>
                      {formatValue(facts.previousRevenue, "money", language)}
                      {" → "}
                      {formatValue(facts.revenue, "money", language)}
                    </p>

                    <small>
                      {t(
                        "Comparison with the preceding fictional reporting period.",
                        "Comparaison avec la période fictive précédente."
                      )}
                    </small>
                  </div>
                </div>
              )}

              {facts.netProfit !== undefined &&
               facts.revenue !== undefined &&
               facts.revenue > 0 && (
                <div className="fh-observation">
                  <Wallet size={20} />

                  <div>
                    <strong>
                      {t("Net profitability", "Rentabilité nette")}
                    </strong>

                    <p>
                      {formatValue(
                        facts.netProfit / facts.revenue * 100,
                        "percent",
                        language
                      )}
                      {" · "}
                      {formatValue(facts.netProfit, "money", language)}
                    </p>

                    <small>
                      {t(
                        "Net profit relative to reported revenue.",
                        "Résultat net rapporté au chiffre d'affaires."
                      )}
                    </small>
                  </div>
                </div>
              )}

              <div className="fh-observation fh-observation-warning">
                <AlertTriangle size={20} />

                <div>
                  <strong>
                    {t("Additional evidence required", "Données complémentaires requises")}
                  </strong>

                  <p>
                    {unavailableCount}{" "}
                    {t(
                      "preview indicators have incomplete inputs or unsatisfied calculation conditions.",
                      "indicateurs présentent des données incomplètes ou des conditions non satisfaites."
                    )}
                  </p>
                </div>
              </div>
            </section>

            <section className="fh-card">
              <div className="fh-card-heading">
                <h2>
                  {t("Assessment coverage", "Couverture de l'évaluation")}
                </h2>
                <p>
                  {t("Indicator availability", "Disponibilité des indicateurs")}
                </p>
              </div>

              <div className="fh-readiness-grid">
                <div>
                  <strong>{indicators.length}</strong>
                  <span>{t("Preview indicators", "Indicateurs")}</span>
                </div>

                <div>
                  <strong>{availableCount}</strong>
                  <span>{t("Calculable", "Calculables")}</span>
                </div>

                <div>
                  <strong>{unavailableCount}</strong>
                  <span>{t("Unavailable", "Indisponibles")}</span>
                </div>
              </div>

              <div className="fh-progress-label">
                <span>
                  {t("Input coverage", "Couverture des données")}
                </span>
                <strong>{coverage}%</strong>
              </div>

              <div className="fh-progress">
                <div style={{ width: `${coverage}%` }} />
              </div>

              <div className="fh-coverage-note">
                <Info size={17} />
                <p>
                  {t(
                    "This percentage represents sample indicator availability, not a financial health score.",
                    "Ce pourcentage représente la disponibilité des indicateurs, et non un score de santé financière."
                  )}
                </p>
              </div>

              <Link
                to={documentsPath}
                className="fh-manage-documents"
              >
                {mode === "full"
                  ? t("Review demo documents", "Consulter les documents fictifs")
                  : t("Open document workspace", "Ouvrir les documents")}
                <ArrowRight size={16} />
              </Link>
            </section>
          </div>
    </>
  );
}
