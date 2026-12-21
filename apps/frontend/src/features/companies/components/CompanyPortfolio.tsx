

import { Building2, Plus, Search, LayoutGrid, List, Globe2, CircleCheck, AlertCircle, Activity, Database, X } from "lucide-react";

import { industries, frameworks } from "../../onboarding/onboardingData";

import "../companies.css";
import type { WorkspaceContext } from "../useCompanyWorkspace";

export default function CompanyPortfolio({ context }: { context: WorkspaceContext }) {
  const { actions, activeCount, attentionCount, companyCurrency, companyStatus, countryFilter, countryName, countryOptions, demoMode, diagnosticCount, filtered, frameworkFilter, frameworkName, industryFilter, industryName, language, openAddForm, readinessFilter, readinessStatus, resetFilters, screen, search, setCountryFilter, setDemoMode, setFrameworkFilter, setIndustryFilter, setReadinessFilter, setSearch, setSelectedId, setStatusFilter, setView, source, statusFilter, t, view } = context;
  return (<> {screen === "portfolio" && (
        <>
          <div className="co-page-heading">
            <div>
              <p className="db-eyebrow">
                {t("Workspace / Companies", "Espace / Entreprises")}
              </p>

              <h1>
                {t("Companies", "Entreprises")}
              </h1>

              <p>
                {t(
                  "Manage company profiles, accounting configurations and financial evidence.",
                  "Gérez vos entreprises, paramètres comptables et justificatifs financiers."
                )}
              </p>
            </div>

            <button
              type="button"
              className="db-primary-button"
              onClick={openAddForm}
            >
              <Plus size={18} />

              {t("Add company", "Ajouter une entreprise")}
            </button>
          </div>

          {/* Development preview */}

          <div className="co-preview">
            <span>
              {t("Development preview", "Aperçu de développement")}
            </span>

            <select
              value={demoMode ? "demo" : "workspace"}
              aria-label={t("Preview mode", "Mode aperçu")}
              onChange={(e) => {
                setDemoMode(e.target.value === "demo");
                setSelectedId(null);
                resetFilters();
              }}
            >
              <option value="workspace">
                {t("My workspace", "Mon espace")}
              </option>

              <option value="demo">
                {t("Fictional portfolio", "Portefeuille fictif")}
              </option>
            </select>
          </div>

          {demoMode && (
            <div className="db-demo-banner">
              <AlertCircle size={17} />

              {t(
                "Fictional companies for demonstration only. Demo records are read-only.",
                "Entreprises fictives de démonstration. Les fiches sont en lecture seule."
              )}
            </div>
          )}

          {/* PORTFOLIO STATISTICS */}

          <div className="co-stats-grid">
            {[
              {
                label: t("Total companies", "Total des entreprises"),
                value: source.length,
                Icon: Building2,
                warning: false,
              },
              {
                label: t("Active companies", "Entreprises actives"),
                value: activeCount,
                Icon: CircleCheck,
                warning: false,
              },
              {
                label: t("Requiring attention", "À examiner"),
                value: attentionCount,
                Icon: AlertCircle,
                warning: true,
              },
              {
                label: t("With diagnostic results", "Avec diagnostics"),
                value: diagnosticCount,
                Icon: Activity,
                warning: false,
              },
            ].map(({ label, value, Icon, warning }) => (
              <article className="db-card co-stat" key={label}>
                <div>
                  <span>{label}</span>

                  <strong>{value}</strong>
                </div>

                <div
                  className={`co-stat-icon ${
                    warning ? "co-stat-warning" : ""
                  }`}
                >
                  <Icon size={23} />
                </div>
              </article>
            ))}
          </div>

          {/* SEARCH AND FILTERS */}

          {source.length > 0 && (
            <section className="db-card co-toolbar">
              <div className="co-toolbar-top">
                <div className="co-search">
                  <Search size={19} />

                  <input
                    value={search}
                    aria-label={t("Search companies", "Rechercher")}
                    placeholder={t(
                      "Search companies or identifiers...",
                      "Rechercher une entreprise..."
                    )}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  {search && (
                    <button
                      className="db-icon-button"
                      type="button"
                      aria-label={t("Clear search", "Effacer")}
                      onClick={() => setSearch("")}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className="co-view-switch">
                  <button
                    type="button"
                    className={view === "cards" ? "co-view-active" : ""}
                    aria-pressed={view === "cards"}
                    onClick={() => setView("cards")}
                  >
                    <LayoutGrid size={17} />

                    {t("Cards", "Cartes")}
                  </button>

                  <button
                    type="button"
                    className={view === "table" ? "co-view-active" : ""}
                    aria-pressed={view === "table"}
                    onClick={() => setView("table")}
                  >
                    <List size={18} />

                    {t("Table", "Tableau")}
                  </button>
                </div>
              </div>

              <div className="co-filters">
                <select
                  aria-label={t("Country", "Pays")}
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                >
                  <option value="">
                    {t("All countries", "Tous les pays")}
                  </option>

                  {countryOptions.map((country) => (
                    <option key={country.value} value={country.value}>
                      {country[language]}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t("Industry", "Secteur")}
                  value={industryFilter}
                  onChange={(e) => setIndustryFilter(e.target.value)}
                >
                  <option value="">
                    {t("All industries", "Tous les secteurs")}
                  </option>

                  {industries.map((industry) => (
                    <option key={industry.value} value={industry.value}>
                      {industry[language]}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t("Framework", "Référentiel")}
                  value={frameworkFilter}
                  onChange={(e) => setFrameworkFilter(e.target.value)}
                >
                  <option value="">
                    {t("All frameworks", "Tous les référentiels")}
                  </option>

                  {frameworks.map((framework) => (
                    <option key={framework.value} value={framework.value}>
                      {framework[language]}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={t("Readiness", "Disponibilité")}
                  value={readinessFilter}
                  onChange={(e) => setReadinessFilter(e.target.value)}
                >
                  <option value="">
                    {t("All readiness states", "Tous les états")}
                  </option>

                  <option value="attention">
                    {t("Requires attention", "À examiner")}
                  </option>

                  <option value="results">
                    {t("With diagnostic results", "Avec diagnostics")}
                  </option>

                  <option value="no-documents">
                    {t("No documents", "Aucun document")}
                  </option>
                </select>

                <select
                  aria-label={t("Company status", "Statut")}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">{t("All statuses", "Tous les statuts")}</option>
                  <option value="active">{t("Active", "Actives")}</option>
                  <option value="archived">{t("Archived", "Archivées")}</option>
                </select>
              </div>

              <div className="co-toolbar-footer">
                <span>
                  {filtered.length} / {source.length}{" "}
                  {t("companies", "entreprises")}
                </span>

                <button
                  type="button"
                  className="db-text-button"
                  onClick={resetFilters}
                >
                  {t("Reset filters", "Réinitialiser")}
                </button>
              </div>
            </section>
          )}

          {/* EMPTY STATES */}

          {source.length === 0 && (
            <section className="db-card co-empty">
              <div className="co-empty-icon">
                <Building2 size={37} />
              </div>

              <h2>
                {t("No companies registered yet", "Aucune entreprise enregistrée")}
              </h2>

              <p>
                {t(
                  "Add your first company to organize its documents, accounting settings and financial reviews.",
                  "Ajoutez votre première entreprise pour organiser ses documents, paramètres comptables et analyses financières."
                )}
              </p>

              <button
                type="button"
                className="db-primary-button"
                onClick={openAddForm}
              >
                <Plus size={18} />
                {t("Add your first company", "Ajouter une entreprise")}
              </button>
            </section>
          )}

          {source.length > 0 && filtered.length === 0 && (
            <section className="db-card co-empty">
              <Search size={33} />

              <h2>
                {t("No matching companies", "Aucune entreprise correspondante")}
              </h2>

              <p>
                {t("Try changing your filters.", "Essayez de modifier vos filtres.")}
              </p>

              <button
                type="button"
                className="db-secondary-button"
                onClick={resetFilters}
              >
                {t("Reset filters", "Réinitialiser")}
              </button>
            </section>
          )}

          {/* CARD VIEW */}

          {view === "cards" && filtered.length > 0 && (
            <div className="co-card-grid">
              {filtered.map((company) => (
                <article
                  className="db-card co-company-card"
                  key={company.id}
                >
                  <div className="co-card-top">
                    <div className="co-company-icon">
                      <Building2 size={24} />
                    </div>

                    {companyStatus(company)}
                  </div>

                  <h2>{company.legalName}</h2>

                  <p className="co-company-location">
                    <Globe2 size={14} />

                    {countryName(company.country)}
                  </p>

                  <p className="co-muted">
                    {industryName(company)}
                  </p>

                  <div className="co-card-data">
                    <div>
                      <span>{t("Framework", "Référentiel")}</span>
                      <strong>{frameworkName(company)}</strong>
                    </div>

                    <div>
                      <span>{t("Currency", "Devise")}</span>
                      <strong>{companyCurrency(company)}</strong>
                    </div>

                    <div>
                      <span>{t("Reporting period", "Exercice")}</span>
                      <strong>{company.latestPeriod || "—"}</strong>
                    </div>

                    <div>
                      <span>{t("Documents", "Documents")}</span>
                      <strong>{company.documentCount}</strong>
                    </div>
                  </div>

                  <div className="co-readiness">
                    <div>
                      <span>{t("Diagnostics available", "Diagnostics disponibles")}</span>

                      <strong>
                        {company.availableDiagnostics} / 5
                      </strong>
                    </div>

                    <div className="db-readiness-bar">
                      <span
                        style={{
                          width: `${company.availableDiagnostics / 5 * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="co-readiness-label">
                    <Database size={15} />

                    {readinessStatus(company)}
                  </div>

                  {actions(company)}
                </article>
              ))}
            </div>
          )}

          {/* TABLE VIEW */}

          {view === "table" && filtered.length > 0 && (
            <section className="db-card">
              <div className="db-table-wrapper">
                <table className="db-table co-table">
                  <thead>
                    <tr>
                      <th>{t("Company", "Entreprise")}</th>
                      <th>{t("Country", "Pays")}</th>
                      <th>{t("Industry", "Secteur")}</th>
                      <th>{t("Framework", "Référentiel")}</th>
                      <th>{t("Currency", "Devise")}</th>
                      <th>{t("Period", "Exercice")}</th>
                      <th>{t("Docs", "Docs")}</th>
                      <th>{t("Diagnostics", "Diagnostics")}</th>
                      <th>{t("Status", "Statut")}</th>
                      <th>{t("Actions", "Actions")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.map((company) => (
                      <tr key={company.id}>
                        <td>
                          <div className="co-table-name">
                            <Building2 size={19} />

                            <strong>{company.legalName}</strong>
                          </div>
                        </td>

                        <td>{countryName(company.country)}</td>
                        <td>{industryName(company)}</td>
                        <td>{frameworkName(company)}</td>
                        <td>{companyCurrency(company)}</td>
                        <td>{company.latestPeriod ?? "—"}</td>
                        <td>{company.documentCount}</td>
                        <td>{company.availableDiagnostics}/5</td>
                        <td>{companyStatus(company)}</td>
                        <td>{actions(company)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )} </>);
}
