
import { Link } from "react-router-dom";
import { Upload, FileText, FolderOpen, Search, CircleCheck, Clock, AlertTriangle, ArrowRight, Eye } from "lucide-react";

import "../documents.css";
import type { WorkspaceContext } from "../useDocumentsWorkspace";
import { type Category, categories, formatSize } from "../useDocumentsWorkspace";

export default function DocumentLibrary({ context }: { context: WorkspaceContext }) {
  const { categoryLabel, company, companyDocuments, demo, filteredDocuments, missingCore, openUpload, pending, periodFilter, periods, removeDocument, replaceDocument, search, selectedPeriod, setDetail, setPeriodFilter, setSearch, setStatusFilter, setTypeFilter, statusBadge, statusFilter, t, typeFilter, validated, view } = context;
  return (<> {view === "library" && (
        <>
          <div className="doc-stat-grid">
            {[
              {
                label: t("Documents received", "Documents reçus"),
                value: companyDocuments.length,
                icon: FolderOpen,
                note: t("Available financial records", "Documents disponibles")
              },
              {
                label: t("Validated", "Validés"),
                value: validated,
                icon: CircleCheck,
                note: t("Verified source records", "Documents vérifiés")
              },
              {
                label: t("Pending review", "En attente"),
                value: pending,
                icon: Clock,
                note: t("Awaiting verification", "Vérification requise")
              },
              {
                label: t("Missing core statements", "États financiers manquants"),
                value: selectedPeriod ? missingCore.length : "—",
                icon: AlertTriangle,
                note: selectedPeriod || t("No reporting period", "Aucune période")
              }
            ].map(item => (
              <section className="doc-card doc-stat" key={item.label}>
                <div className="doc-stat-top">
                  <span>{item.label}</span>
                  <item.icon size={19} />
                </div>

                <strong>{item.value}</strong>
                <small>{item.note}</small>
              </section>
            ))}
          </div>

          <section className="doc-card doc-library">
            <div className="doc-section-heading">
              <div>
                <h2>{t("Document library", "Bibliothèque de documents")}</h2>
                <p>
                  {filteredDocuments.length} / {companyDocuments.length}{" "}
                  {t("documents", "documents")}
                </p>
              </div>
            </div>

            <div className="doc-filters">
              <div className="doc-search">
                <Search size={17} />
                <input
                  aria-label={t("Search documents", "Rechercher des documents")}
                  placeholder={t("Search documents...", "Rechercher...")}
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>

              <select
                aria-label={t("Document type", "Type de document")}
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
              >
                <option value="">{t("All types", "Tous les types")}</option>
                {(Object.keys(categories) as Category[]).map(key => (
                  <option key={key} value={key}>
                    {categoryLabel(key)}
                  </option>
                ))}
              </select>

              <select
                aria-label={t("Period", "Période")}
                value={periodFilter}
                onChange={e => setPeriodFilter(e.target.value)}
              >
                <option value="">{t("All periods", "Toutes les périodes")}</option>
                {periods.map(period => (
                  <option key={period}>{period}</option>
                ))}
              </select>

              <select
                aria-label={t("Status", "Statut")}
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="">{t("All statuses", "Tous les statuts")}</option>
                <option value="validated">{t("Validated", "Validé")}</option>
                <option value="pending">{t("Pending", "En attente")}</option>
              </select>

              <button
                className="doc-link"
                onClick={() => {
                  setSearch("");
                  setTypeFilter("");
                  setStatusFilter("");
                  setPeriodFilter("");
                }}
              >
                {t("Reset filters", "Réinitialiser")}
              </button>
            </div>

            {filteredDocuments.length ? (
              <div className="doc-table-wrapper">
                <table className="doc-table">
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>{t("Category", "Catégorie")}</th>
                      <th>{t("Period & scope", "Période et périmètre")}</th>
                      <th>{t("Status", "Statut")}</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDocuments.map(document => (
                      <tr key={document.id}>
                        <td>
                          <div className="doc-file">
                            <div className="doc-file-icon">
                              <FileText size={21} />
                            </div>
                            <div>
                              <strong>{document.name}</strong>
                              <small>
                                {formatSize(document.size)} · {document.date}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>{categoryLabel(document.category)}</td>
                        <td>
                          {document.period}
                          <small>
                            {document.currency} ·{" "}
                            {document.scope === "individual"
                              ? t("Individual", "Individuel")
                              : document.scope === "consolidated"
                                ? t("Consolidated", "Consolidé")
                                : t("Unknown", "Inconnu")}
                          </small>
                        </td>
                        <td>{statusBadge(document.status)}</td>
                        <td>
                          <div className="doc-row-actions">
                            <button
                              className="doc-link"
                              onClick={() => setDetail(document)}
                            >
                              <Eye size={15} />
                              {t("Review", "Consulter")}
                            </button>

                            {!demo && (
                              <>
                                <label className="doc-link doc-replace">
                                  {t("Replace", "Remplacer")}
                                  <input
                                    type="file"
                                    accept=".pdf,.xlsx,.csv"
                                    onChange={e => {
                                      replaceDocument(document, e.target.files?.[0]);
                                      e.target.value = "";
                                    }}
                                  />
                                </label>

                                <button
                                  className="doc-remove"
                                  onClick={() => removeDocument(document)}
                                >
                                  {t("Remove", "Supprimer")}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="doc-empty">
                <div className="doc-empty-icon">
                  <FolderOpen size={32} />
                </div>

                <h2>
                  {companyDocuments.length
                    ? t("No matching documents", "Aucun résultat")
                    : t("No financial documents yet", "Aucun document financier")}
                </h2>

                <p>
                  {company
                    ? t(
                        "Add financial statements to begin reviewing your company.",
                        "Ajoutez vos états financiers pour commencer."
                      )
                    : t(
                        "Create a company before adding financial documents.",
                        "Créez une entreprise avant d'ajouter des documents."
                      )}
                </p>

                {company ? (
                  <button
                    className="db-primary-button"
                    onClick={openUpload}
                  >
                    <Upload size={16} />
                    {t("Upload documents", "Importer des documents")}
                  </button>
                ) : (
                  <Link className="db-primary-button" to="/companies">
                    {t("Add a company", "Ajouter une entreprise")}
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}
          </section>

          {company && (
            <section className="doc-card">
              <div className="doc-section-heading">
                <div>
                  <h2>
                    {t("Missing documents & impact", "Documents manquants et impact")}
                  </h2>
                  <p>
                    {t(
                      "Only supported indicators can be calculated.",
                      "Seuls les indicateurs appuyés par des données peuvent être calculés."
                    )}
                  </p>
                </div>
              </div>

              {!selectedPeriod ? (
                <p className="doc-muted">
                  {t("No reporting period available.", "Aucune période disponible.")}
                </p>
              ) : missingCore.length ? (
                missingCore.map(category => (
                  <div className="doc-missing-row" key={category}>
                    <AlertTriangle size={20} />
                    <div>
                      <strong>{categoryLabel(category)}</strong>
                      <small>{selectedPeriod}</small>
                    </div>
                    <button className="doc-link" onClick={openUpload}>
                      {t("Add document", "Ajouter")}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="doc-info">
                  <CircleCheck size={19} />
                  {t(
                    "Core statements are present. Verification is still required.",
                    "Les états principaux sont présents. La vérification reste nécessaire."
                  )}
                </div>
              )}
            </section>
          )}
        </>
      )} </>);
}
