import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, CircleCheck, Clock, Info, Wallet } from "lucide-react";
import { creditIndicators } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskReadiness({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { availableCount, coverage, documentsPath, extended, t, unavailableCount } = workspace;

  return (
    <>
<div className="fh-bottom-grid">

            <section className="fh-card">

              <div className="fh-card-heading">
                <h2>
                  {t("Attention center", "Points d'attention")}
                </h2>

                <p>
                  {t(
                    "Review evidence before concluding.",
                    "Examiner les justificatifs avant de conclure."
                  )}
                </p>
              </div>

              <div className="fh-observation">

                {extended
                  ? <CircleCheck size={19} />
                  : <AlertTriangle size={19} />}

                <div>
                  <strong>
                    {t("Repayment evidence", "Justificatifs de remboursement")}
                  </strong>

                  <p>
                    {extended
                      ? t(
                          "Available in the contractual demonstration.",
                          "Disponibles dans la démonstration contractuelle."
                        )
                      : t(
                          "Debt service calculations require additional records.",
                          "Des données supplémentaires sont nécessaires."
                        )}
                  </p>
                </div>

              </div>

              <div className="fh-observation">

                <Clock size={19} />

                <div>
                  <strong>
                    {t("Payment history unavailable", "Historique des paiements indisponible")}
                  </strong>

                  <p>
                    {t(
                      "No actual missed or completed payments have been established.",
                      "Aucun paiement effectué ou manqué n'a été établi."
                    )}
                  </p>
                </div>

              </div>

              <div className="fh-observation">

                <Wallet size={19} />

                <div>
                  <strong>
                    {t("Collateral not assessed", "Garanties non évaluées")}
                  </strong>

                  <p>
                    {t(
                      "Eligible valuations and secured debt evidence are required.",
                      "Des évaluations éligibles et des justificatifs de dette garantie sont nécessaires."
                    )}
                  </p>
                </div>

              </div>

            </section>

            <section className="fh-card">

              <div className="fh-card-heading">
                <h2>
                  {t("Data quality & readiness", "Qualité et disponibilité des données")}
                </h2>
              </div>

              <div className="fh-readiness-grid">

                <div>
                  <strong>{creditIndicators.length}</strong>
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
                  {t("Indicator coverage", "Couverture des indicateurs")}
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
                    "Coverage represents data availability, not the company's creditworthiness or probability of default.",
                    "La couverture représente la disponibilité des données, et non la solvabilité ou la probabilité de défaut."
                  )}
                </p>
              </div>

              <Link
                className="fh-manage-documents"
                to={documentsPath}
              >
                {t("Manage documents", "Gérer les documents")}
                <ArrowRight size={15} />
              </Link>

            </section>

          </div>
    </>
  );
}
