

import { ChevronRight } from "lucide-react";

import { sampleCompany } from "../dashboardData";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "../dashboard.css";
import type { WorkspaceContext } from "../useDashboardWorkspace";

export default function RecentActivity({ context }: { context: WorkspaceContext }) {
  const { documents, isEmpty, isFull, language, previewModule, t } = context;
  return (<section className="db-card">
                <div className="db-card-header">
                  <div>
                    <h2>
                      {t(
                        "Recent activity & reports",
                        "Activité récente et rapports"
                      )}
                    </h2>

                    <p>
                      {t(
                        "Latest financial documents and analytical activity.",
                        "Derniers documents et activités analytiques."
                      )}
                    </p>
                  </div>

                  <button
                    className="db-text-button"
                    onClick={() => previewModule(t("Reports", "Rapports"))}
                  >
                    {t("View all", "Voir tout")}
                    <ChevronRight size={15} />
                  </button>
                </div>

                {isEmpty ? (
                  <p className="db-muted">
                    {t("No recent activity", "Aucune activité récente")}
                  </p>
                ) : (
                  <div className="db-table-wrapper">
                    <table className="db-table">
                      <thead>
                        <tr>
                          <th>Document</th>
                          <th>{t("Period", "Période")}</th>
                          <th>{t("Scope", "Périmètre")}</th>
                          <th>{t("Status", "Statut")}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {documents.map((document) => (
                          <tr key={document.name}>
                            <td>{document.name}</td>
                            <td>FY 2025</td>
                            <td>
                              {isFull
                                ? sampleCompany.scope[language]
                                : "—"}
                            </td>

                            <td>
                              <span
                                className={`db-document-status ${
                                  document.status === "validated"
                                    ? "db-positive"
                                    : "db-warning"
                                }`}
                              >
                                <i />
                                {document.status === "validated"
                                  ? t("Validated", "Validé")
                                  : t("Pending", "En attente")}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>);
}
