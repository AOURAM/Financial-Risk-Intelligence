import { ArrowRight, CircleCheck, Search, ShieldCheck, X } from "lucide-react";
import { fraudDimensions, priorityLabels, statusLabels } from "../fraudDetectionData";
import type { ReviewStatus } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudReview({ workspace }: { workspace: FraudWorkspaceState }) {
  const { detailRef, extended, filteredObservations, language, money, notice, openObservation, priority, renderUnavailable, reviewNotes, reviewStatus, saveReview, search, selectedObservation, setPriority, setReviewNotes, setReviewStatus, setSearch, setSelectedId, setStatus, status, t } = workspace;

  return (
    <>
<section
            className="fh-card"
            id="fd-queue"
          >

            <div className="fh-card-heading">

              <h2>
                {t(
                  "Investigation queue",
                  "File d'investigation"
                )}
              </h2>

              <p>
                {t(
                  "Financial observations and data-quality issues are distinguished.",
                  "Les anomalies financières sont distinguées des problèmes de qualité des données."
                )}
              </p>

            </div>

            {extended ? (
              <>

                <div className="fd-filter-bar">

                  <div className="fd-search">

                    <Search size={17} />

                    <input
                      value={search}
                      aria-label={t("Search observations", "Rechercher")}
                      placeholder={t("Search observations...", "Rechercher...")}
                      onChange={event =>
                        setSearch(event.target.value)
                      }
                    />

                  </div>

                  <select
                    className="fd-select"
                    aria-label={t("Review priority", "Priorité")}
                    value={priority}
                    onChange={event =>
                      setPriority(event.target.value)
                    }
                  >
                    <option value="all">
                      {t("All priorities", "Toutes les priorités")}
                    </option>
                    <option value="high">
                      {priorityLabels.high[language]}
                    </option>
                    <option value="medium">
                      {priorityLabels.medium[language]}
                    </option>
                    <option value="quality">
                      {priorityLabels.quality[language]}
                    </option>
                  </select>

                  <select
                    className="fd-select"
                    aria-label={t("Review status", "Statut")}
                    value={status}
                    onChange={event =>
                      setStatus(event.target.value)
                    }
                  >
                    <option value="all">
                      {t("All statuses", "Tous les statuts")}
                    </option>
                    <option value="open">
                      {statusLabels.open[language]}
                    </option>
                    <option value="review">
                      {statusLabels.review[language]}
                    </option>
                    <option value="resolved">
                      {statusLabels.resolved[language]}
                    </option>
                  </select>

                </div>

                <div className="fh-table-wrapper">

                  <table className="fh-table fd-table">

                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{t("Observation", "Observation")}</th>
                        <th>{t("Amount", "Montant")}</th>
                        <th>{t("Priority", "Priorité")}</th>
                        <th>{t("Status", "Statut")}</th>
                        <th>{t("Evidence", "Justificatifs")}</th>
                      </tr>
                    </thead>

                    <tbody>

                      {filteredObservations.map(item => (
                        <tr key={item.id}>

                          <td className="fd-table-id">
                            {item.id}
                          </td>

                          <td>
                            <strong>{item.title[language]}</strong>

                            <small>
                              {fraudDimensions.find(
                                dimension =>
                                  dimension.id === item.dimension
                              )?.label[language]}
                              {" · "}
                              {item.date}
                            </small>
                          </td>

                          <td className="fd-table-amount">
                            {money(item.amount)}
                          </td>

                          <td>
                            <span className={`fd-badge fd-${item.priority}`}>
                              {priorityLabels[item.priority][language]}
                            </span>
                          </td>

                          <td>
                            <span className={`fd-badge fd-status-${item.status}`}>
                              {statusLabels[item.status][language]}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="fh-link"
                              onClick={() => openObservation(item)}
                            >
                              {t("View details", "Détails")}
                              <ArrowRight size={13} />
                            </button>
                          </td>

                        </tr>
                      ))}

                      {filteredObservations.length === 0 && (
                        <tr>
                          <td colSpan={6}>
                            {t(
                              "No observations match the selected filters.",
                              "Aucune observation ne correspond aux filtres."
                            )}
                          </td>
                        </tr>
                      )}

                    </tbody>

                  </table>

                </div>

              </>
            ) : renderUnavailable(
              t(
                "Transaction-level findings have not been established.",
                "Aucune analyse des transactions n'a été établie."
              )
            )}

          </section>

          {/* OBSERVATION DETAIL */}

          {selectedObservation && (

            <section
              ref={detailRef}
              tabIndex={-1}
              className="fh-card fd-detail-panel"
            >

              <div className="fh-heading-row">

                <div>

                  <span className={`fd-badge fd-${selectedObservation.priority}`}>
                    {selectedObservation.id}
                    {" · "}
                    {priorityLabels[selectedObservation.priority][language]}
                  </span>

                  <h2 className="fd-detail-title">
                    {selectedObservation.title[language]}
                  </h2>

                </div>

                <button
                  type="button"
                  className="fh-icon-button"
                  aria-label={t("Close observation", "Fermer")}
                  onClick={() => setSelectedId(null)}
                >
                  <X size={18} />
                </button>

              </div>

              <div className="fd-detail-amount">

                <span>
                  {t("Amount under review", "Montant examiné")}
                </span>

                <strong>
                  {money(selectedObservation.amount)}
                </strong>

                <span>
                  {t(
                    "Not a confirmed financial loss",
                    "Il ne s'agit pas d'une perte confirmée"
                  )}
                </span>

              </div>

              <div className="fd-detail-grid">

                {[
                  {
                    title: t("Why it was flagged", "Motif du signalement"),
                    content: selectedObservation.explanation[language],
                  },
                  {
                    title: t("Detection method", "Méthode de détection"),
                    content: selectedObservation.method[language],
                  },
                  {
                    title: t("Supporting evidence", "Pièces justificatives"),
                    content: selectedObservation.evidence[language],
                  },
                  {
                    title: t("Possible legitimate explanations", "Explications légitimes possibles"),
                    content: selectedObservation.alternative[language],
                  },
                ].map(item => (
                  <article key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.content}</p>
                  </article>
                ))}

              </div>

              {selectedObservation.id === "OBS-2025-014" && (

                <div className="fd-payment-pair">

                  {[
                    {
                      id: "JRN-1182",
                      date: "2025-11-16",
                    },
                    {
                      id: "JRN-1197",
                      date: "2025-11-18",
                    },
                  ].map(item => (
                    <div key={item.id}>

                      <span>{item.id}</span>

                      <strong>{money(184500)}</strong>

                      <small>
                        {item.date} · INV-AM-4419
                      </small>

                    </div>
                  ))}

                </div>

              )}

              <div className="fd-recommendation">

                <ShieldCheck size={21} />

                <div>
                  <strong>
                    {t(
                      "Recommended verification",
                      "Vérification recommandée"
                    )}
                  </strong>

                  <p>
                    {selectedObservation.recommendation[language]}
                  </p>
                </div>

              </div>

              <div className="fd-review-form">

                <h3>
                  {t(
                    "Reviewer notes and resolution",
                    "Notes et résolution"
                  )}
                </h3>

                <textarea
                  value={reviewNotes}
                  aria-label={t("Reviewer notes", "Notes")}
                  placeholder={t(
                    "Document your review and supporting explanation...",
                    "Documentez votre examen et vos explications..."
                  )}
                  onChange={event =>
                    setReviewNotes(event.target.value)
                  }
                />

                <div className="fd-review-actions">

                  <select
                    className="fd-select"
                    aria-label={t("Review status", "Statut")}
                    value={reviewStatus}
                    onChange={event =>
                      setReviewStatus(
                        event.target.value as ReviewStatus
                      )
                    }
                  >
                    <option value="open">
                      {statusLabels.open[language]}
                    </option>
                    <option value="review">
                      {statusLabels.review[language]}
                    </option>
                    <option value="resolved">
                      {statusLabels.resolved[language]}
                    </option>
                  </select>

                  <button
                    type="button"
                    className="db-primary-button"
                    onClick={saveReview}
                  >
                    <CircleCheck size={16} />
                    {t("Save review note", "Enregistrer")}
                  </button>

                </div>

                {notice && (
                  <p role="status" className="fd-notice">
                    {notice}
                  </p>
                )}

              </div>

            </section>

          )}
    </>
  );
}
