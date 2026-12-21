import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, ArrowRight, ArrowUpRight, Pencil, Archive, ArchiveRestore, Upload, CircleCheck, ShieldCheck, FileText, Activity } from "lucide-react";

import { getCountries, getCurrencies, getFiscalMonths, industries, subsectors, legalStructures, companySizes, listingStatuses, frameworks, frequencies, reportingUnits, reportingScopes } from "../onboarding/onboardingData";
import type { Language, Option } from "../onboarding/onboardingData";
import { useCompanyStore, addCompany, updateCompany, archiveCompany, restoreCompany, selectCompany, demoCompanies } from "./companyStore";
import type { Company, CompanyDraft } from "./companyStore";
import "./companies.css";

export type Screen = "portfolio" | "add" | "edit" | "profile";

export type ProfileTab =
  | "overview"
  | "information"
  | "accounting"
  | "documents"
  | "diagnostics"
  | "activity";

export const moduleTitles = [
  ["Financial Health", "Santé financière"],
  ["Credit Risk", "Risque de crédit"],
  ["Fraud & Anomaly Review", "Revue des anomalies"],
  ["Cash Flow Intelligence", "Analyse de trésorerie"],
  ["Bankruptcy Risk", "Risque de défaillance"],
];

export function useCompanyWorkspace({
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

  
 return { accountingPanel, actions, activeCount, activityPanel, archive, attentionCount, companyCurrency, companyStatus, countryFilter, countryName, countryOptions, demoMode, diagnosticCount, diagnosticPanel, documentsPanel, filtered, frameworkFilter, frameworkName, industryFilter, industryName, infoPanel, language, notice, openAddForm, openOverview, readinessFilter, readinessStatus, resetFilters, restore, save, screen, search, selected, selectedId, setCountryFilter, setDemoMode, setFrameworkFilter, setIndustryFilter, setNotice, setReadinessFilter, setScreen, setSearch, setSelectedId, setStatusFilter, setTab, setView, showPortfolio, source, statusFilter, t, tab, uploadDocuments, view };
}
export type WorkspaceContext = ReturnType<typeof useCompanyWorkspace>;
