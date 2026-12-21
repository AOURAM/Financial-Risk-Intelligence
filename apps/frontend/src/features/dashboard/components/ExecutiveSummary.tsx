

import { sampleCompany } from "../dashboardData";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "../dashboard.css";
import type { WorkspaceContext } from "../useDashboardWorkspace";

export default function ExecutiveSummary({ context }: { context: WorkspaceContext }) {
  const { cashDecline, isEmpty, isFull, isPartial, previewModule, stats, t, validation } = context;
  return (<section className="db-executive-summary">
                <div className="db-summary-content">
                  <div>
                    <p className="db-summary-eyebrow">
                      {t("Executive summary", "Synthèse financière")}
                      {!isEmpty && ` · FY ${sampleCompany.period}`}
                    </p>

                    <h1>
                      {isFull
                        ? t(
                            "Good morning. Atlas has financial items that need your review.",
                            "Bonjour. Atlas présente des éléments financiers à examiner."
                          )
                        : isPartial
                          ? t(
                              "Your financial review is incomplete.",
                              "Votre analyse financière est incomplète."
                            )
                          : t(
                              "Your financial intelligence starts here.",
                              "Votre intelligence financière commence ici."
                            )}
                    </h1>

                    <p className="db-summary-description">
                      {isFull
                        ? t(
                            `Cash declined ${cashDecline}% and ${stats.pending} documents are still pending. Review the supporting evidence before the assessment is finalised.`,
                            `La trésorerie a diminué de ${cashDecline} % et ${stats.pending} documents restent en attente. Examinez les justificatifs avant de finaliser l'analyse.`
                          )
                        : t(
                            "Upload and validate your financial documents to explore supported financial indicators.",
                            "Importez et validez vos documents financiers pour explorer les indicateurs disponibles."
                          )}
                    </p>

                    <div className="db-summary-actions">
                      <button
                        className="db-primary-button"
                        onClick={() =>
                          previewModule(
                            isEmpty
                              ? "Documents"
                              : "Cash Flow Intelligence"
                          )
                        }
                      >
                        {isEmpty
                          ? t("Upload documents", "Importer")
                          : t(
                              "Review cash flow",
                              "Examiner la trésorerie"
                            )}
                      </button>

                      <button
                        className="db-secondary-button"
                        onClick={() => previewModule("Documents")}
                      >
                        {t(
                          "Manage documents",
                          "Gérer les documents"
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="db-summary-health">
                    <div
                      className={`db-health-ring ${
                        isFull ? "db-health-sample" : ""
                      }`}
                    >
                      <div className="db-health-ring-inner">
                        <strong>{isFull ? "72" : "—"}</strong>
                        <small>
                          {isFull
                            ? t("OF 100", "SUR 100")
                            : t("No score", "Sans score")}
                        </small>
                      </div>
                    </div>

                    <div>
                      <span className="db-health-label">
                        {t("Financial health", "Santé financière")}
                      </span>

                      <h2>
                        {isFull
                          ? t("Stable", "Stable")
                          : t("Unavailable", "Indisponible")}
                      </h2>

                      <small>
                        {isFull
                          ? t("Sample score", "Score fictif")
                          : t(
                              "Missing evidence",
                              "Données manquantes"
                            )}
                      </small>
                    </div>
                  </div>
                </div>

                <div className="db-summary-stats">
                  <div>
                    <strong>{stats.received}</strong>
                    <span>
                      {t("Documents received", "Documents reçus")}
                    </span>
                  </div>

                  <div>
                    <strong>
                      {validation === null ? "—" : `${validation}%`}
                    </strong>
                    <span>{t("Validated", "Validés")}</span>
                  </div>

                  <div>
                    <strong>{isFull ? "3" : "—"}</strong>
                    <span>
                      {t(
                        "Observations to review",
                        "Observations à examiner"
                      )}
                    </span>
                  </div>
                </div>
              </section>);
}
