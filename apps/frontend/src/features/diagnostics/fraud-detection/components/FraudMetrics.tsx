import { ArrowRight, ShieldCheck } from "lucide-react";
import { fraudDimensions, fraudSignals } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudMetrics({ workspace }: { workspace: FraudWorkspaceState }) {
  const { activeObservations, balanceDifference, changeDimension, dimension, evaluatedSignals, language, openObservation, t } = workspace;

  return (
    <>
<section className="fh-card fd-dimension-card">

            <div className="fh-card-heading">
              <h2>
                {t("Diagnostic dimensions", "Dimensions diagnostiques")}
              </h2>

              <p>
                {fraudSignals.length}{" "}
                {t("Candidate detection signals", "Signaux de détection")}
              </p>
            </div>

            <nav className="fh-dimensions">

              <button
                type="button"
                aria-pressed={dimension === "overview"}
                className={
                  dimension === "overview"
                    ? "fh-dimension-active"
                    : ""
                }
                onClick={() => changeDimension("overview")}
              >
                {t("Overview", "Vue d'ensemble")}
              </button>

              {fraudDimensions.map(item => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={dimension === item.id}
                  className={
                    dimension === item.id
                      ? "fh-dimension-active"
                      : ""
                  }
                  onClick={() => changeDimension(item.id)}
                >
                  {item.label[language]}
                </button>
              ))}

            </nav>

          </section>

          {/* DIMENSION DETAIL */}

          {dimension !== "overview" && (

            <div className="fh-metrics-grid">

              {fraudSignals
                .filter(item => item.dimension === dimension)
                .map(signal => {

                  const evaluated =
                    evaluatedSignals.includes(signal.id);

                  const leads = activeObservations.filter(
                    item => item.signalId === signal.id
                  );

                  return (
                    <article
                      key={signal.id}
                      className="fh-card fh-metric-card"
                    >

                      <div className="fh-metric-top">
                        <span>{signal.id}</span>
                        <ShieldCheck size={17} />
                      </div>

                      <h3>{signal.label[language]}</h3>

                      <strong className="fh-metric-value">
                        {!evaluated
                          ? "—"
                          : leads.length > 0
                            ? leads.length
                            : t("Evaluated", "Évalué")}
                      </strong>

                      {!evaluated ? (
                        <span className="fh-status fh-status-warning">
                          {t("Unavailable", "Indisponible")}
                        </span>
                      ) : signal.id === "FD-F01" ? (
                        <p>
                          {Math.abs(balanceDifference) < 0.000001
                            ? t(
                                "The fictional balance sheet balances.",
                                "Le bilan fictif est équilibré."
                              )
                            : t(
                                "Accounting identity difference requires review.",
                                "L'écart comptable nécessite un examen."
                              )}
                        </p>
                      ) : (
                        <p>
                          {t(
                            "Fictional demonstration result.",
                            "Résultat de démonstration fictif."
                          )}
                        </p>
                      )}

                      {leads.map(item => (
                        <button
                          type="button"
                          className="fh-link"
                          key={item.id}
                          onClick={() => openObservation(item)}
                        >
                          {t("Inspect observation", "Examiner l'observation")}
                          <ArrowRight size={14} />
                        </button>
                      ))}

                    </article>
                  );
                })}

            </div>
          )}
    </>
  );
}
