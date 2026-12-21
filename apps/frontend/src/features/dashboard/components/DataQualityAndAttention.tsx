

import { ArrowRight, AlertTriangle, CircleCheck, ShieldAlert, Clock } from "lucide-react";

import { sampleCompany } from "../dashboardData";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "../dashboard.css";
import type { WorkspaceContext } from "../useDashboardWorkspace";

export default function DataQualityAndAttention({ context }: { context: WorkspaceContext }) {
  const { cashDecline, isEmpty, isFull, language, previewModule, stats, t, validation } = context;
  return (<section className="db-bottom-grid">
                <article className="db-card db-readiness-card">
                  <div className="db-card-header">
                    <div>
                      <h2>
                        {t(
                          "Data quality & readiness",
                          "Qualité des données"
                        )}
                      </h2>

                      <p>
                        {t(
                          "Review the available financial evidence.",
                          "Examinez les justificatifs disponibles."
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="db-readiness-grid">
                    {[
                      [stats.received, t("Received", "Reçus")],
                      [stats.validated, t("Validated", "Validés")],
                      [stats.pending, t("Pending", "En attente")],
                    ].map(([value, label]) => (
                      <div key={label}>
                        <strong>{value}</strong>
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>

                  <div className="db-readiness-label">
                    <span>
                      {t(
                        "Document validation",
                        "Validation documentaire"
                      )}
                    </span>

                    <strong>
                      {validation === null ? "—" : `${validation}%`}
                    </strong>
                  </div>

                  <div className="db-readiness-bar">
                    <span
                      style={{ width: `${validation ?? 0}%` }}
                    />
                  </div>

                  <div className="db-data-row">
                    <span>
                      {t(
                        "Accounting framework",
                        "Référentiel comptable"
                      )}
                    </span>

                    <strong>{isEmpty ? "—" : "CGNC · Demo"}</strong>
                  </div>

                  <div className="db-data-row">
                    <span>
                      {t("Reporting scope", "Périmètre comptable")}
                    </span>

                    <strong>
                      {isFull ? sampleCompany.scope[language] : "—"}
                    </strong>
                  </div>

                  <button
                    className="db-secondary-button db-full-button"
                    onClick={() => previewModule("Documents")}
                  >
                    {t(
                      "Manage documents",
                      "Gérer les documents"
                    )}
                    <ArrowRight size={16} />
                  </button>
                </article>

                <article className="db-card" id="db-attention">
                  <div className="db-card-header">
                    <div>
                      <h2>{t("Attention center", "Points d'attention")}</h2>
                      <p>
                        {t(
                          "Financial observations and missing evidence.",
                          "Observations financières et données manquantes."
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="db-alert-list">
                    {isFull && (
                      <div className="db-alert">
                        <AlertTriangle size={17} className="db-warning" />

                        <div>
                          <h3>
                            {t(
                              "Review cash balance movement",
                              "Examiner la trésorerie"
                            )}
                          </h3>
                          <p>
                            {t(
                              `The fictional cash balance declined by ${cashDecline}%. Review supporting records.`,
                              `La trésorerie fictive a diminué de ${cashDecline} %. Examinez les justificatifs.`
                            )}
                          </p>
                        </div>

                        <span className="db-alert-status db-warning">
                          {t("Review", "À examiner")}
                        </span>
                      </div>
                    )}

                    {!isEmpty && (
                      <div className="db-alert">
                        <CircleCheck size={17} className="db-positive" />

                        <div>
                          <h3>
                            {t(
                              "Income statement available",
                              "Compte de résultat disponible"
                            )}
                          </h3>
                          <p>
                            {t(
                              "Revenue and net profit can be displayed in this demonstration.",
                              "Le chiffre d'affaires et le résultat net sont disponibles dans cette démonstration."
                            )}
                          </p>
                        </div>

                        <span className="db-alert-status db-positive">
                          {t("Ready", "Disponible")}
                        </span>
                      </div>
                    )}

                    {isFull && (
                      <div className="db-alert">
                        <ShieldAlert size={17} className="db-critical" />

                        <div>
                          <h3>
                            {t("Unusual observations", "Observations inhabituelles")}
                          </h3>
                          <p>
                            {t(
                              "Three fictional observations require human review. They do not establish fraud.",
                              "Trois observations fictives nécessitent une revue humaine. Elles ne prouvent pas une fraude."
                            )}
                          </p>
                        </div>

                        <span className="db-alert-status db-critical">
                          {t("Human review", "Revue humaine")}
                        </span>
                      </div>
                    )}

                    <div className="db-alert">
                      <Clock size={17} className="db-muted" />

                      <div>
                        <h3>
                          {t(
                            "Bankruptcy assessment unavailable",
                            "Évaluation de défaillance indisponible"
                          )}
                        </h3>
                        <p>
                          {t(
                            "Model eligibility and supporting evidence have not been established.",
                            "L'admissibilité du modèle et les justificatifs ne sont pas établis."
                          )}
                        </p>
                      </div>

                      <span className="db-alert-status db-muted">
                        {t("Missing evidence", "Données manquantes")}
                      </span>
                    </div>
                  </div>
                </article>
              </section>);
}
