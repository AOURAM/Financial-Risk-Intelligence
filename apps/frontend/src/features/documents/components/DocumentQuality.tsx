

import { CircleCheck, ArrowRight, ShieldCheck } from "lucide-react";

import "../documents.css";
import type { WorkspaceContext } from "../useDocumentsWorkspace";
import { diagnosticRequirements } from "../useDocumentsWorkspace";

export default function DocumentQuality({ context }: { context: WorkspaceContext }) {
  const { categoryLabel, companyDocuments, openUpload, pending, periodDocuments, periods, selectedPeriod, setPeriodFilter, setSearch, setStatusFilter, setTypeFilter, setView, t, validated, view } = context;
  return (<> {view === "quality" && (
        <>
          <section className="doc-card">
            <div className="doc-section-heading">
              <div>
                <h2>
                  {t("Data quality & diagnostic readiness", "Qualité et disponibilité des diagnostics")}
                </h2>
                <p>
                  {t(
                    "Review document availability for each diagnostic independently.",
                    "Vérifiez la disponibilité des données pour chaque diagnostic."
                  )}
                </p>
              </div>

              <select
                aria-label={t("Reporting period", "Période")}
                value={selectedPeriod}
                onChange={e => setPeriodFilter(e.target.value)}
              >
                {!periods.length && <option value="">—</option>}
                {periods.map(period => (
                  <option key={period}>{period}</option>
                ))}
              </select>
            </div>

            <div className="doc-quality-summary">
              <div>
                <strong>{companyDocuments.length}</strong>
                <span>{t("Received", "Reçus")}</span>
              </div>
              <div>
                <strong>{validated}</strong>
                <span>{t("Validated", "Validés")}</span>
              </div>
              <div>
                <strong>{pending}</strong>
                <span>{t("Pending", "En attente")}</span>
              </div>
            </div>

            <div className="doc-progress-label">
              <span>{t("Document verification", "Vérification des documents")}</span>
              <strong>
                {companyDocuments.length
                  ? Math.round(validated / companyDocuments.length * 100) + "%"
                  : "—"}
              </strong>
            </div>

            <div className="doc-progress">
              <div style={{
                width: `${companyDocuments.length
                  ? validated / companyDocuments.length * 100 : 0}%`
              }} />
            </div>
          </section>

          <section className="doc-card">
            <h2>{t("Diagnostic evidence", "Données par diagnostic")}</h2>

            <div className="doc-table-wrapper">
              <table className="doc-table doc-quality-table">
                <thead>
                  <tr>
                    <th>Diagnostic</th>
                    <th>{t("Available documents", "Documents disponibles")}</th>
                    <th>{t("Evidence to collect", "Données à collecter")}</th>
                    <th>{t("Evidence status", "Statut des données")}</th>
                    <th>{t("Next action", "Action suivante")}</th>
                  </tr>
                </thead>

                <tbody>
                  {diagnosticRequirements.map(diagnostic => {
                    const available = diagnostic.evidence.filter(category =>
                      periodDocuments.some(d =>
                        d.category === category && d.status === "validated"
                      )
                    );

                    const missing = diagnostic.evidence.filter(category =>
                      !periodDocuments.some(d => d.category === category)
                    );

                    const awaiting = diagnostic.evidence.filter(category =>
                      periodDocuments.some(d => d.category === category) &&
                      !available.includes(category)
                    );

                    return (
                      <tr key={diagnostic.title[0]}>
                        <td>
                          <strong>{t(...diagnostic.title)}</strong>
                        </td>
                        <td>
                          {available.length
                            ? available.map(category => (
                                <div className="doc-evidence-line" key={category}>
                                  <CircleCheck size={14} />
                                  {categoryLabel(category)}
                                </div>
                              ))
                            : "—"}
                        </td>
                        <td>
                          {missing.map(category => (
                            <div className="doc-evidence-missing" key={category}>
                              {categoryLabel(category)}
                            </div>
                          ))}
                          {awaiting.map(category => (
                            <div key={category}>
                              {categoryLabel(category)} ·{" "}
                              {t("Pending", "En attente")}
                            </div>
                          ))}
                          {!missing.length && !awaiting.length && "—"}
                        </td>
                        <td>
                          <span className="doc-status doc-status-pending">
                            {missing.length
                              ? t("Incomplete evidence", "Données incomplètes")
                              : awaiting.length
                                ? t("Awaiting verification", "En attente")
                                : t("Eligibility check required", "Admissibilité à vérifier")}
                          </span>
                        </td>
                        <td>
                          <button
                            className="doc-link"
                            onClick={() => {
                              if (missing.length) openUpload();
                              else {
                                setTypeFilter("");
                                setStatusFilter("");
                                setSearch("");
                                setView("library");
                              }
                            }}
                          >
                            {missing.length
                              ? t("Add evidence", "Ajouter")
                              : t("Review evidence", "Consulter")}
                            <ArrowRight size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="doc-info">
              <ShieldCheck size={19} />
              {t(
                "Document availability does not establish model eligibility or risk conclusions. Verified financial fields and supported methodologies are required.",
                "La disponibilité des documents ne garantit pas l'admissibilité des modèles. Les données vérifiées et les méthodologies applicables restent nécessaires."
              )}
            </div>
          </section>
        </>
      )} </>);
}
