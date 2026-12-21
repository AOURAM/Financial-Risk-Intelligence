import { AlertTriangle, ArrowRight, CircleCheck, Clock, Info } from "lucide-react";
import { fraudSignals } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudSummary({ workspace }: { workspace: FraudWorkspaceState }) {
  const { activeObservations, coverage, evaluatedCount, extended, highCount, mediumCount, openCount, resolvedCount, reviewCount, setDimension, setPriority, setStatus, t, unavailableCount } = workspace;

  return (
    <>
<section className="fh-executive">

            <div className="fd-executive-main">

              <div className="fh-executive-copy">

                <div className="fh-eyebrow">
                  {t(
                    "Executive anomaly assessment",
                    "Évaluation exécutive des anomalies"
                  )}{" · FY 2025"}
                </div>

                <h2>
                  {extended
                    ? activeObservations.length > 0
                      ? t(
                          `${activeObservations.length} observations require further examination.`,
                          `${activeObservations.length} observations nécessitent un examen approfondi.`
                        )
                      : t(
                          "The fictional review queue has been resolved.",
                          "La file d'examen fictive a été résolue."
                        )
                    : t(
                        "Financial integrity review requires additional evidence.",
                        "L'examen de l'intégrité financière nécessite des justificatifs supplémentaires."
                      )}
                </h2>

                <p>
                  {extended
                    ? t(
                        "Unusual financial activity is illustrated in the fictional demonstration. Review supporting records before drawing conclusions.",
                        "Des activités financières inhabituelles sont illustrées dans la démonstration fictive. Examinez les justificatifs avant toute conclusion."
                      )
                    : t(
                        "Transaction, supplier and banking checks remain unavailable without the required records.",
                        "Les contrôles des transactions, fournisseurs et banques nécessitent des données supplémentaires."
                      )}
                </p>

              </div>

            </div>

            <div className="fd-executive-stats">

              {[
                {
                  label: t("Active review leads", "Observations actives"),
                  value: extended ? activeObservations.length : "—",
                },
                {
                  label: t("Open observations", "Observations ouvertes"),
                  value: extended ? openCount : "—",
                },
                {
                  label: t("Under review", "En cours"),
                  value: extended ? reviewCount : "—",
                },
                {
                  label: t("Detection coverage", "Couverture"),
                  value: `${evaluatedCount} / ${fraudSignals.length}`,
                },
              ].map(item => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}

            </div>

            <div className="fd-method-note">

              <Info size={17} />

              <p>
                {t(
                  `An anomaly does not establish fraud. Coverage (${coverage.toFixed(1)}%) represents evaluated demonstration signals, not fraud probability.`,
                  `Une anomalie ne constitue pas une preuve de fraude. La couverture (${coverage.toFixed(1)} %) représente les signaux évalués, et non une probabilité de fraude.`
                )}
              </p>

              <a href="#fd-queue">
                {t("Investigation queue", "File d'investigation")}
                <ArrowRight size={14} />
              </a>

            </div>

          </section>

          {/* COLORED PRIORITY CARDS */}

          <div className="fd-priority-grid">

            <article className="fd-priority-card fd-high-card">

              <div className="fd-priority-heading">
                <AlertTriangle size={20} />

                <span>
                  {t("High-priority observations", "Priorité haute")}
                </span>
              </div>

              <strong>{extended ? highCount : "—"}</strong>

              <p>
                {t(
                  "Observations requiring prioritized review.",
                  "Observations nécessitant un examen prioritaire."
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setDimension("overview");
                  setPriority("high");
                  setStatus("all");

                  document.getElementById("fd-queue")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t("View observations", "Voir les observations")}
                <ArrowRight size={14} />
              </button>

            </article>

            <article className="fd-priority-card fd-medium-card">

              <div className="fd-priority-heading">
                <Clock size={20} />

                <span>
                  {t("Medium-priority observations", "Priorité moyenne")}
                </span>
              </div>

              <strong>{extended ? mediumCount : "—"}</strong>

              <p>
                {t(
                  "Patterns requiring additional context.",
                  "Observations nécessitant un contexte supplémentaire."
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setDimension("overview");
                  setPriority("medium");
                  setStatus("all");

                  document.getElementById("fd-queue")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t("View observations", "Voir les observations")}
                <ArrowRight size={14} />
              </button>

            </article>

            <article className="fd-priority-card fd-resolved-card">

              <div className="fd-priority-heading">
                <CircleCheck size={20} />

                <span>
                  {t("Resolved observations", "Observations résolues")}
                </span>
              </div>

              <strong>{extended ? resolvedCount : "—"}</strong>

              <p>
                {t(
                  "Observations with a documented resolution.",
                  "Observations avec résolution documentée."
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setDimension("overview");
                  setPriority("all");
                  setStatus("resolved");

                  document.getElementById("fd-queue")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t("View resolutions", "Voir les résolutions")}
                <ArrowRight size={14} />
              </button>

            </article>

          </div>

          <div className="fd-coverage-strip">

            <span>
              <b>{evaluatedCount}</b>{" "}
              {t("Evaluated signals", "Signaux évalués")}
            </span>

            <span>
              <b>{unavailableCount}</b>{" "}
              {t("Unavailable signals", "Signaux indisponibles")}
            </span>

            <span>
              <b>{extended ? activeObservations.length : "—"}</b>{" "}
              {t("Pending human reviews", "Examens humains")}
            </span>

          </div>
    </>
  );
}
