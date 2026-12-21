import { Link } from "react-router-dom";
import { Activity, AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskSummary({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { availableCount, coverage, documentsPath, extended, t, unavailableCount, year } = workspace;

  return (
    <>
<section className="fh-executive">

            <div className="fh-executive-main">

              <div className="fh-executive-copy">

                <div className="fh-eyebrow">
                  {t("Credit assessment", "Évaluation du crédit")}
                  {" · "} FY {year}
                </div>

                <h2>
                  {extended
                    ? t(
                        "Explore repayment capacity and debt exposure.",
                        "Explorez la capacité de remboursement et l'exposition à la dette."
                      )
                    : t(
                        "Understand the credit position before drawing conclusions.",
                        "Comprenez la situation de crédit avant de tirer des conclusions."
                      )}
                </h2>

                <p>
                  {extended
                    ? t(
                        "Fictional contractual evidence supports additional calculations. Payment history and collateral eligibility remain unavailable.",
                        "Les données contractuelles fictives permettent des calculs supplémentaires. L'historique des paiements et les garanties restent indisponibles."
                      )
                    : t(
                        "Available financial indicators provide a preliminary view. Additional repayment and contractual evidence is required.",
                        "Les indicateurs disponibles offrent une première analyse. Des justificatifs contractuels supplémentaires sont nécessaires."
                      )}
                </p>

                <div className="cr-executive-actions">
                  <a
                    className="db-primary-button"
                    href="#cr-assessment"
                  >
                    {t("View assessment", "Voir l'évaluation")}
                    <ArrowRight size={15} />
                  </a>

                  <Link
                    className="cr-outline-button"
                    to={documentsPath}
                  >
                    {t("Review evidence", "Examiner les justificatifs")}
                  </Link>
                </div>

              </div>

              <div className="fh-executive-coverage">

                <span>
                  {t("Assessment coverage", "Couverture de l'analyse")}
                </span>

                <strong className="fh-coverage-value">
                  {coverage}<small>%</small>
                </strong>

                <div className="fh-coverage-track">
                  <div style={{ width: `${coverage}%` }} />
                </div>

                <span>
                  {t("Indicator availability", "Disponibilité des indicateurs")}
                </span>

                <span>
                  {t("Not a credit score", "Ce n'est pas un score de crédit")}
                </span>

              </div>
            </div>

            <div className="fh-executive-bottom">

              <div>
                <Activity size={20} />

                <strong>
                  {availableCount}{" "}
                  {t("Calculable indicators", "Indicateurs calculables")}
                </strong>

                <p>
                  {t("Supported by available inputs", "Données disponibles")}
                </p>
              </div>

              <div>
                <AlertTriangle size={20} />

                <strong>
                  {unavailableCount}{" "}
                  {t("Unavailable indicators", "Indicateurs indisponibles")}
                </strong>

                <p>
                  {t("Additional evidence required", "Justificatifs nécessaires")}
                </p>
              </div>

              <div>
                <ShieldCheck size={20} />

                <strong>
                  {t("Credit rating unavailable", "Notation indisponible")}
                </strong>

                <p>
                  {t("No validated credit model", "Aucun modèle validé")}
                </p>
              </div>

            </div>
          </section>
    </>
  );
}
