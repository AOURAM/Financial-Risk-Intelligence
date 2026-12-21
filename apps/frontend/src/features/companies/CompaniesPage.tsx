
/// <reference types="vite/client" />

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Building2,
  Plus,
  Search,
  LayoutGrid,
  List,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pencil,
  Archive,
  ArchiveRestore,
  Upload,
  Globe2,
  CircleCheck,
  AlertCircle,
  ShieldCheck,
  FileText,
  Activity,
  Database,
  X,
} from "lucide-react";

import DashboardPage from "../dashboard/DashboardPage";
import CompanyForm from "./CompanyForm";

import {
  getCountries,
  getCurrencies,
  getFiscalMonths,
  industries,
  subsectors,
  legalStructures,
  companySizes,
  listingStatuses,
  frameworks,
  frequencies,
  reportingUnits,
  reportingScopes,
} from "../onboarding/onboardingData";

import type {
  Language,
  Option,
} from "../onboarding/onboardingData";

import {
  useCompanyStore,
  addCompany,
  updateCompany,
  archiveCompany,
  restoreCompany,
  selectCompany,
  demoCompanies,
} from "./companyStore";

import type {
  Company,
  CompanyDraft,
} from "./companyStore";

import "./companies.css";

type Screen = "portfolio" | "add" | "edit" | "profile";

type ProfileTab =
  | "overview"
  | "information"
  | "accounting"
  | "documents"
  | "diagnostics"
  | "activity";

const moduleTitles = [
  ["Financial Health", "Santé financière"],
  ["Credit Risk", "Risque de crédit"],
  ["Fraud & Anomaly Review", "Revue des anomalies"],
  ["Cash Flow Intelligence", "Analyse de trésorerie"],
  ["Bankruptcy Risk", "Risque de défaillance"],
];

function CompanyWorkspace({
  language,
}: {
  language: Language;
}) {
  const navigate = useNavigate();

  const { companies } = useCompanyStore();

  const [screen, setScreen] = useState<Screen>("portfolio");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [view, setView] = useState<"cards" | "table">("cards");

  const [demoMode, setDemoMode] = useState(
    () => new URLSearchParams(window.location.search)
      .get("preview") === "demo"
  );

  const [search, setSearch] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [frameworkFilter, setFrameworkFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [readinessFilter, setReadinessFilter] = useState("");
  const [tab, setTab] = useState<ProfileTab>("overview");
  const [notice, setNotice] = useState("");

  const t = (en: string, fr: string) =>
    language === "en" ? en : fr;

  const source = demoMode ? demoCompanies : companies;

  const selected = source.find(
    (company) => company.id === selectedId
  );

  const countryOptions = useMemo(
    () => getCountries(language),
    [language]
  );

  const resolve = (
    options: Option[],
    value: string
  ) => {
    if (!value) return "—";

    return (
      options.find((item) => item.value === value)?.[language]
      ?? value
    );
  };

  const countryName = (code: string) =>
    resolve(countryOptions, code);

  const industryName = (company: Company) =>
    company.industry === "other"
      ? company.industryOther || t("Other", "Autre")
      : resolve(industries, company.industry);

  const frameworkName = (company: Company) => {
    if (["LOCAL", "OTHER"].includes(company.framework)) {
      return company.frameworkOther || resolve(
        frameworks,
        company.framework
      );
    }

    return resolve(frameworks, company.framework);
  };

  const companyCurrency = (company: Company) =>
    company.currency === "other"
      ? company.currencyOther || "—"
      : !company.currency || company.currency === "unknown"
        ? "—"
        : company.currency;

  const requiresAttention = (company: Company) =>
    company.status === "active" &&
    (
      company.verificationStatus === "unverified" ||
      company.documentCount === 0 ||
      company.validatedDocumentCount < company.documentCount
    );

  const activeCount = source.filter(
    (company) => company.status === "active"
  ).length;

  const attentionCount = source.filter(
    requiresAttention
  ).length;

  const diagnosticCount = source.filter(
    (company) =>
      company.status === "active" &&
      company.availableDiagnostics > 0
  ).length;

  const filtered = source.filter((company) => {
    const query = search.trim().toLowerCase();

    const searchable = [
      company.legalName,
      countryName(company.country),
      industryName(company),
      ...company.identifiers.map((item) => item.value),
    ].join(" ").toLowerCase();

    if (query && !searchable.includes(query)) {
      return false;
    }

    if (
      countryFilter &&
      company.country !== countryFilter
    ) {
      return false;
    }

    if (
      industryFilter &&
      company.industry !== industryFilter
    ) {
      return false;
    }

    if (
      frameworkFilter &&
      company.framework !== frameworkFilter
    ) {
      return false;
    }

    if (
      statusFilter !== "all" &&
      company.status !== statusFilter
    ) {
      return false;
    }

    if (
      readinessFilter === "attention" &&
      !requiresAttention(company)
    ) {
      return false;
    }

    if (
      readinessFilter === "results" &&
      company.availableDiagnostics === 0
    ) {
      return false;
    }

    if (
      readinessFilter === "no-documents" &&
      company.documentCount !== 0
    ) {
      return false;
    }

    return true;
  });

  const resetFilters = () => {
    setSearch("");
    setCountryFilter("");
    setIndustryFilter("");
    setFrameworkFilter("");
    setStatusFilter("all");
    setReadinessFilter("");
  };

  const showPortfolio = () => {
    setScreen("portfolio");
    setSelectedId(null);
    setNotice("");
  };

  const openCompany = (company: Company) => {
    setSelectedId(company.id);
    setTab("overview");
    setScreen("profile");
    setNotice("");
  };

  const openAddForm = () => {
    setDemoMode(false);
    setSelectedId(null);
    setScreen("add");
    setNotice("");
  };

  const openOverview = (company: Company) => {
    if (company.isDemo) {
      if (company.id === "demo-atlas") {
        navigate("/dashboard?preview=full");
      } else {
        setNotice(
          t(
            "A dedicated dashboard dataset is not available for this fictional company.",
            "Aucun jeu de données dédié n'est disponible pour cette entreprise fictive."
          )
        );
      }

      return;
    }

    if (company.status === "archived") {
      setNotice(
        t(
          "Restore this company before opening its active dashboard.",
          "Restaurez cette entreprise avant d'ouvrir son tableau de bord."
        )
      );

      return;
    }

    selectCompany(company.id);
    navigate("/dashboard");
  };

  const uploadDocuments = (company: Company) => {
    setNotice(
      t(
        `Document upload for ${company.legalName} will be connected in the Documents module.`,
        `L'importation des documents de ${company.legalName} sera connectée au module Documents.`
      )
    );
  };

  const archive = (company: Company) => {
    if (company.isDemo) return;

    const confirmed = window.confirm(
      t(
        `Archive ${company.legalName}? Its existing records will be retained.`,
        `Archiver ${company.legalName} ? Les données existantes seront conservées.`
      )
    );

    if (!confirmed) return;

    archiveCompany(company.id);

    setNotice(
      t("Company archived.", "Entreprise archivée.")
    );
  };

  const restore = (company: Company) => {
    if (company.isDemo) return;

    restoreCompany(company.id);

    setNotice(
      t("Company restored.", "Entreprise restaurée.")
    );
  };

  const save = (draft: CompanyDraft) => {
    if (screen === "edit" && selected) {
      updateCompany(selected.id, draft);
      setScreen("profile");
      setTab("overview");
      return;
    }

    const company = addCompany(draft);

    setSelectedId(company.id);
    setTab("overview");
    setScreen("profile");
  };

  const dateLabel = (date: string) =>
    new Intl.DateTimeFormat(language, {
      dateStyle: "medium",
    }).format(new Date(date));

  const companyStatus = (company: Company) => (
    <span
      className={
        `db-status ${
          company.status === "active"
            ? "db-status-teal"
            : "db-status-neutral"
        }`
      }
    >
      {company.status === "active"
        ? t("Active", "Active")
        : t("Archived", "Archivée")}
    </span>
  );

  const readinessStatus = (company: Company) => {
    if (company.documentCount === 0) {
      return t("No documents", "Aucun document");
    }

    if (company.verificationStatus === "unverified") {
      return t("Awaiting verification", "Vérification en attente");
    }

    if (
      company.validatedDocumentCount < company.documentCount
    ) {
      return t("Partial evidence", "Données partielles");
    }

    return t("Documents validated", "Documents validés");
  };

  const actions = (company: Company) => (
    <div className="co-actions">
      <button
        type="button"
        className="db-secondary-button"
        onClick={() => openCompany(company)}
      >
        {t("View company", "Voir")}
        <ArrowRight size={15} />
      </button>

      {company.status === "active" && (
        <button
          type="button"
          className="db-icon-button"
          title={t("Financial overview", "Vue financière")}
          aria-label={t("Financial overview", "Vue financière")}
          onClick={() => openOverview(company)}
        >
          <ArrowUpRight size={19} />
        </button>
      )}

      {!company.isDemo && company.status === "active" && (
        <>
          <button
            type="button"
            className="db-icon-button"
            title={t("Edit company", "Modifier")}
            aria-label={t("Edit company", "Modifier")}
            onClick={() => {
              setSelectedId(company.id);
              setScreen("edit");
            }}
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            className="db-icon-button"
            title={t("Archive company", "Archiver")}
            aria-label={t("Archive company", "Archiver")}
            onClick={() => archive(company)}
          >
            <Archive size={18} />
          </button>
        </>
      )}

      {!company.isDemo && company.status === "archived" && (
        <button
          type="button"
          className="db-icon-button"
          title={t("Restore company", "Restaurer")}
          aria-label={t("Restore company", "Restaurer")}
          onClick={() => restore(company)}
        >
          <ArchiveRestore size={18} />
        </button>
      )}
    </div>
  );

  const details = (
    items: Array<[string, string]>
  ) => (
    <div className="co-detail-grid">
      {items.map(([label, value]) => (
        <div className="co-detail-item" key={label}>
          <span>{label}</span>
          <strong>{value || "—"}</strong>
        </div>
      ))}
    </div>
  );

  const infoPanel = (company: Company) => (
    <section className="db-card">
      <div className="db-card-header">
        <h2>
          {t("Company information", "Informations de l'entreprise")}
        </h2>

        <Building2 size={21} className="db-teal-text" />
      </div>

      {details([
        [
          t("Legal name", "Dénomination sociale"),
          company.legalName,
        ],
        [
          t("Country", "Pays"),
          countryName(company.country),
        ],
        [
          t("Industry", "Secteur"),
          industryName(company),
        ],
        [
          t("Subsector", "Sous-secteur"),
          resolve(
            subsectors[company.industry] ?? [],
            company.subsector
          ),
        ],
        [
          t("Legal structure", "Forme juridique"),
          company.legalStructure === "other"
            ? company.legalStructureOther
            : resolve(legalStructures, company.legalStructure),
        ],
        [
          t("Company size", "Taille de l'entreprise"),
          resolve(companySizes, company.companySize),
        ],
        [
          t("Listing status", "Statut de cotation"),
          resolve(listingStatuses, company.listingStatus),
        ],
      ])}

      <div className="db-divider" />

      <h3>
        {t("Registration identifiers", "Identifiants légaux")}
      </h3>

      {company.identifiers.length > 0 ? (
        <div className="co-identifiers">
          {company.identifiers.map((item, index) => (
            <div key={index}>
              <span>{item.type}</span>
              <strong>{item.value}</strong>
            </div>
          ))}
        </div>
      ) : (
        <p className="co-muted">
          {t("No identifiers provided.", "Aucun identifiant renseigné.")}
        </p>
      )}
    </section>
  );

  const accountingPanel = (company: Company) => (
    <section className="db-card">
      <div className="db-card-header">
        <h2>
          {t("Accounting configuration", "Configuration comptable")}
        </h2>

        <span className="db-status db-status-neutral">
          {company.verificationStatus === "verified" && company.isDemo
            ? t("Verified — demo", "Vérifié — démo")
            : t("Declared — unverified", "Déclaré — non vérifié")}
        </span>
      </div>

      <div className="co-policy">
        <ShieldCheck size={22} />

        <p>
          {t(
            "Company settings provide accounting context. Actual financial documents must confirm the framework, currency, units and reporting scope for each period.",
            "Les paramètres de l'entreprise fournissent un contexte comptable. Les documents doivent confirmer le référentiel, la devise, les unités et le périmètre de chaque période."
          )}
        </p>
      </div>

      {details([
        [
          t("Accounting framework", "Référentiel comptable"),
          frameworkName(company),
        ],
        [
          t("Reporting currency", "Devise de présentation"),
          company.currency === "other"
            ? company.currencyOther
            : resolve(getCurrencies(language), company.currency),
        ],
        [
          t("Fiscal year starting month", "Mois de début d'exercice"),
          resolve(getFiscalMonths(language), company.fiscalMonth),
        ],
        [
          t("Reporting frequency", "Fréquence"),
          resolve(frequencies, company.frequency),
        ],
        [
          t("Reporting units", "Unités"),
          resolve(reportingUnits, company.units),
        ],
        [
          t("Reporting scope", "Périmètre"),
          company.scope === "both"
            ? t("Individual and consolidated", "Individuel et consolidé")
            : resolve(reportingScopes, company.scope),
        ],
      ])}

      {!company.isDemo && company.status === "active" && (
        <button
          type="button"
          className="db-secondary-button"
          onClick={() => setScreen("edit")}
        >
          <Pencil size={16} />

          {t("Edit configuration", "Modifier")}
        </button>
      )}
    </section>
  );

  const documentsPanel = (company: Company) => (
    <section className="db-card">
      <div className="db-card-header">
        <h2>
          {t("Document readiness", "Disponibilité des documents")}
        </h2>

        <FileText size={22} className="db-teal-text" />
      </div>

      <div className="co-document-counts">
        <div>
          <strong>{company.documentCount}</strong>
          <span>{t("Received", "Reçus")}</span>
        </div>

        <div>
          <strong>{company.validatedDocumentCount}</strong>
          <span>{t("Validated", "Validés")}</span>
        </div>

        <div>
          <strong>
            {company.documentCount - company.validatedDocumentCount}
          </strong>

          <span>{t("Pending", "En attente")}</span>
        </div>
      </div>

      <p className="co-muted">
        {company.documentCount === 0
          ? t(
              "No financial documents have been uploaded.",
              "Aucun document financier n'a été importé."
            )
          : t(
              "Individual document records will be connected through the Documents module.",
              "Les dossiers individuels seront connectés via le module Documents."
            )}
      </p>

      {company.status === "active" && (
        <button
          type="button"
          className="db-primary-button"
          onClick={() => uploadDocuments(company)}
        >
          <Upload size={17} />

          {t("Upload documents", "Importer des documents")}
        </button>
      )}
    </section>
  );

  const diagnosticPanel = (company: Company) => (
    <section className="db-card">
      <div className="db-card-header">
        <h2>
          {t("Diagnostic availability", "Disponibilité des diagnostics")}
        </h2>

        <Activity size={22} className="db-teal-text" />
      </div>

      <div className="co-diagnostic-list">
        {moduleTitles.map(([en, fr]) => (
          <div key={en}>
            <span>{t(en, fr)}</span>

            <span className="db-status db-status-neutral">
              {t("Awaiting module connection", "Connexion en attente")}
            </span>
          </div>
        ))}
      </div>

      <p className="co-muted">
        {company.isDemo
          ? t(
              "Portfolio availability counts are fictional preview data.",
              "Les compteurs de disponibilité sont des données fictives."
            )
          : t(
              "Eligibility will be determined by validated evidence and each diagnostic's methodology.",
              "L'admissibilité sera déterminée par les données validées et la méthodologie de chaque diagnostic."
            )}
      </p>
    </section>
  );

  const activityPanel = (company: Company) => (
    <section className="db-card">
      <div className="db-card-header">
        <h2>{t("Company activity", "Activité de l'entreprise")}</h2>
      </div>

      <div className="co-activity-row">
        <CircleCheck size={19} />

        <div>
          <strong>
            {t("Company registered", "Entreprise enregistrée")}
          </strong>

          <span>{dateLabel(company.createdAt)}</span>
        </div>
      </div>

      {company.updatedAt !== company.createdAt && (
        <div className="co-activity-row">
          <Activity size={19} />

          <div>
            <strong>
              {t("Company record updated", "Fiche mise à jour")}
            </strong>

            <span>{dateLabel(company.updatedAt)}</span>
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div className="co-page">

      {notice && (
        <div className="db-notice" role="status">
          <AlertCircle size={19} />
          <p>{notice}</p>

          <button
            type="button"
            className="db-icon-button"
            aria-label={t("Dismiss", "Fermer")}
            onClick={() => setNotice("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ADD / EDIT COMPANY */}

      {(screen === "add" || screen === "edit") && (
        <CompanyForm
          key={`${screen}-${selectedId ?? "new"}`}
          language={language}
          initial={screen === "edit" ? selected : undefined}
          onSave={save}
          onCancel={() => {
            if (screen === "edit") {
              setScreen("profile");
            } else {
              showPortfolio();
            }
          }}
        />
      )}

      {/* COMPANY PORTFOLIO */}

      {screen === "portfolio" && (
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
      )}

      {/* INDIVIDUAL COMPANY PROFILE */}

      {screen === "profile" && selected && (
        <>
          <button
            type="button"
            className="db-text-button co-back-button"
            onClick={showPortfolio}
          >
            <ArrowLeft size={17} />

            {t("Back to companies", "Retour aux entreprises")}
          </button>

          {selected.isDemo && (
            <div className="db-demo-banner">
              <AlertCircle size={17} />

              {t(
                "Fictional demonstration company.",
                "Entreprise fictive de démonstration."
              )}
            </div>
          )}

          <section className="db-card co-profile-header">
            <div className="co-profile-identity">
              <div className="co-profile-icon">
                <Building2 size={35} />
              </div>

              <div>
                <div className="co-profile-name">
                  <h1>{selected.legalName}</h1>
                  {companyStatus(selected)}
                </div>

                <p>
                  {countryName(selected.country)} ·{" "}
                  {industryName(selected)} ·{" "}
                  {companyCurrency(selected)}
                </p>
              </div>
            </div>

            <div className="co-profile-actions">
              {!selected.isDemo && selected.status === "active" && (
                <button
                  type="button"
                  className="db-secondary-button"
                  onClick={() => setScreen("edit")}
                >
                  <Pencil size={17} />
                  {t("Edit company", "Modifier")}
                </button>
              )}

              {selected.status === "active" && (
                <>
                  <button
                    type="button"
                    className="db-primary-button"
                    onClick={() => uploadDocuments(selected)}
                  >
                    <Upload size={17} />

                    {t("Upload documents", "Importer")}
                  </button>

                  <button
                    type="button"
                    className="db-secondary-button"
                    onClick={() => openOverview(selected)}
                  >
                    {t("Financial overview", "Vue financière")}

                    <ArrowUpRight size={17} />
                  </button>
                </>
              )}

              {!selected.isDemo && (
                <button
                  type="button"
                  className="db-secondary-button"
                  onClick={() =>
                    selected.status === "active"
                      ? archive(selected)
                      : restore(selected)
                  }
                >
                  {selected.status === "active"
                    ? <Archive size={17} />
                    : <ArchiveRestore size={17} />}

                  {selected.status === "active"
                    ? t("Archive", "Archiver")
                    : t("Restore", "Restaurer")}
                </button>
              )}
            </div>
          </section>

          <nav className="co-tabs" aria-label={t("Company sections", "Sections de l'entreprise")}>
            {([
              ["overview", t("Overview", "Vue d'ensemble")],
              ["information", t("Company information", "Informations")],
              ["accounting", t("Accounting configuration", "Comptabilité")],
              ["documents", t("Documents", "Documents")],
              ["diagnostics", t("Diagnostic history", "Historique des diagnostics")],
              ["activity", t("Activity", "Activité")],
            ] as Array<[ProfileTab, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={tab === id ? "co-tab-active" : ""}
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          {tab === "overview" && (
            <>
              <div className="co-profile-overview-grid">
                {documentsPanel(selected)}
                {diagnosticPanel(selected)}
              </div>

              {infoPanel(selected)}
              {accountingPanel(selected)}
            </>
          )}

          {tab === "information" && infoPanel(selected)}

          {tab === "accounting" && accountingPanel(selected)}

          {tab === "documents" && documentsPanel(selected)}

          {tab === "diagnostics" && diagnosticPanel(selected)}

          {tab === "activity" && activityPanel(selected)}
        </>
      )}
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <DashboardPage
      section="companies"
      renderContent={(language) => (
        <CompanyWorkspace language={language} />
      )}
    />
  );
}
