
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  FolderOpen,
  Activity,
  History,
  SlidersHorizontal,
  FileText,
  Settings,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  Upload,
  Bell,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  ArrowRight,
  Info,
  HeartPulse,
  CreditCard,
  ShieldAlert,
  Wallet,
  Shield,
  Database,
  AlertTriangle,
  CircleCheck,
  Clock,
  Sun,
  Moon,
  X,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import Brand from "../../components/ui/Brand";

import {
  metrics,
  diagnostics,
  performance,
  sampleCompany,
  sampleFinancials,
  sampleDocuments,
  recentActivity,
  formatMetric,
} from "./dashboardData";

import type {
  Language,
  DashboardMode,
  Metric,
} from "./dashboardData";

import "./dashboard.css";

const diagnosticIcons = [
  HeartPulse,
  CreditCard,
  ShieldAlert,
  Wallet,
  Shield,
];

export default function DashboardPage() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("fri-language") === "fr"
        ? "fr"
        : "en";
    } catch {
      return "en";
    }
  });

  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(true);

  const [selectedMetric, setSelectedMetric] =
    useState<Metric | null>(null);

  const [notice, setNotice] = useState("");

  const [mode, setMode] = useState<DashboardMode>(() => {
    const preview = new URLSearchParams(window.location.search)
      .get("preview");

    if (preview === "full" || preview === "partial") {
      return preview;
    }

    return "empty";
  });

  const t = (en: string, fr: string) =>
    language === "en" ? en : fr;

  const isEmpty = mode === "empty";
  const isFull = mode === "full";
  const isPartial = mode === "partial";

  const documentStats = sampleDocuments[mode];

  useEffect(() => {
    document.documentElement.lang = language;

    try {
      localStorage.setItem("fri-language", language);
    } catch {
      // Language remains available for the current session.
    }
  }, [language]);

  const chartData = isFull
    ? performance
    : performance.slice(-1);

  const navigatePreview = (name: string) => {
    setNotice(
      t(
        `${name} — This module will be implemented next.`,
        `${name} — Ce module sera implémenté ultérieurement.`
      )
    );

    setMobileMenu(false);
  };

  const uploadDocuments = () => {
    setNotice(
      t(
        "Document upload is not connected yet. We will implement the Documents module and its backend separately.",
        "L'importation de documents n'est pas encore connectée. Le module Documents et son backend seront implémentés séparément."
      )
    );
  };

  const menuItem = (
    name: string,
    Icon: typeof LayoutDashboard,
    active = false
  ) => (
    <button
      type="button"
      className={`db-nav-item ${active ? "db-nav-active" : ""}`}
      title={name}
      aria-current={active ? "page" : undefined}
      onClick={() => {
        if (active) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          setMobileMenu(false);
        } else {
          navigatePreview(name);
        }
      }}
    >
      <Icon size={19} />
      <span className="db-nav-text">{name}</span>
    </button>
  );

  const changeMode = (value: DashboardMode) => {
    setMode(value);
    setSelectedMetric(null);
    setNotice("");
  };

  const money = (value: number) =>
    new Intl.NumberFormat(
      language === "fr" ? "fr-FR" : "en-GB",
      { maximumFractionDigits: 1 }
    ).format(value) + "M MAD";

  return (
    <div
      className={[
        "fri-dashboard",
        dark ? "db-dark" : "",
        collapsed ? "db-collapsed" : "",
        mobileMenu ? "db-mobile-open" : "",
      ].join(" ")}
    >
      {mobileMenu && (
        <button
          type="button"
          className="db-mobile-overlay"
          aria-label={t("Close navigation", "Fermer la navigation")}
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside className="db-sidebar">
        <div className="db-sidebar-top">
          <div className="db-brand">
            <Brand />
          </div>

          <button
            type="button"
            className="db-icon-button db-collapse-button"
            aria-label={t("Toggle sidebar", "Réduire le menu")}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
        </div>

        <nav
          className="db-navigation"
          aria-label={t("Main navigation", "Navigation principale")}
        >
          <p className="db-nav-heading">
            {t("Workspace", "Espace de travail")}
          </p>

          {menuItem(
            t("Overview", "Vue d'ensemble"),
            LayoutDashboard,
            true
          )}

          {menuItem(t("Companies", "Entreprises"), Building2)}

          {menuItem(t("Documents", "Documents"), FolderOpen)}

          <p className="db-nav-heading">
            {t("Financial intelligence", "Intelligence financière")}
          </p>

          <button
            type="button"
            className="db-nav-item"
            onClick={() => setDiagnosticsOpen(!diagnosticsOpen)}
            aria-expanded={diagnosticsOpen}
            title="Diagnostics"
          >
            <Activity size={19} />

            <span className="db-nav-text">
              Diagnostics
            </span>

            <ChevronDown
              className={
                diagnosticsOpen
                  ? "db-nav-chevron db-rotated"
                  : "db-nav-chevron"
              }
              size={15}
            />
          </button>

          {diagnosticsOpen && !collapsed && (
            <div className="db-subnavigation">
              {diagnostics.map((diagnostic, index) => {
                const Icon = diagnosticIcons[index];

                return (
                  <button
                    type="button"
                    key={diagnostic.id}
                    onClick={() =>
                      navigatePreview(diagnostic.title[language])
                    }
                  >
                    <Icon size={15} />

                    <span>
                      {diagnostic.title[language]}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {menuItem(
            t("Historical analysis", "Analyse historique"),
            History
          )}

          {menuItem(t("Simulator", "Simulateur"), SlidersHorizontal)}

          {menuItem(t("Reports", "Rapports"), FileText)}
        </nav>

        <div className="db-sidebar-bottom">
          {menuItem(t("Settings", "Paramètres"), Settings)}

          {menuItem(t("Help & Support", "Aide et support"), HelpCircle)}

          <div className="db-profile">
            <div className="db-avatar">FR</div>

            <div className="db-profile-details">
              <strong>{t("My workspace", "Mon espace")}</strong>
              <span>{t("FRI preview", "Aperçu FRI")}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}

      <div className="db-workspace">

        {/* HEADER */}

        <header className="db-header">
          <div className="db-header-left">
            <button
              type="button"
              className="db-icon-button db-mobile-menu"
              aria-label={t("Open navigation", "Ouvrir le menu")}
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>

            <div className="db-company-display">
              <Building2 size={19} />

              <div>
                <strong>
                  {isEmpty
                    ? t("My workspace", "Mon espace")
                    : sampleCompany.name}
                </strong>

                <small>
                  {isEmpty
                    ? t("No company selected", "Aucune entreprise sélectionnée")
                    : t("FY 2025 · MAD · Individual", "2025 · MAD · Individuel")}
                </small>
              </div>
            </div>
          </div>

          <div className="db-header-actions">
            <button
              type="button"
              className="db-primary-button db-upload-button"
              onClick={uploadDocuments}
            >
              <Upload size={17} />

              <span>
                {t("Upload documents", "Importer")}
              </span>
            </button>

            <button
              type="button"
              className="db-icon-button"
              aria-label={t("Notifications", "Notifications")}
              onClick={() => {
                document
                  .getElementById("db-attention")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Bell size={20} />
            </button>

            <button
              type="button"
              className="db-icon-button"
              aria-label={
                dark
                  ? t("Light mode", "Mode clair")
                  : t("Dark mode", "Mode sombre")
              }
              onClick={() => setDark(!dark)}
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="db-language">
              <button
                type="button"
                aria-pressed={language === "en"}
                className={language === "en" ? "db-lang-active" : ""}
                onClick={() => {
                  setLanguage("en");
                  setNotice("");
                }}
              >
                EN
              </button>

              <button
                type="button"
                aria-pressed={language === "fr"}
                className={language === "fr" ? "db-lang-active" : ""}
                onClick={() => {
                  setLanguage("fr");
                  setNotice("");
                }}
              >
                FR
              </button>
            </div>
          </div>
        </header>

        <main className="db-main">

          {/* PAGE HEADING */}

          <section className="db-intro">
            <div>
              <p className="db-eyebrow">
                {t("Workspace / Overview", "Espace / Vue d'ensemble")}
              </p>

              <h1>
                {t("Financial overview", "Vue d'ensemble financière")}
              </h1>

              <p className="db-description">
                {t(
                  "Understand performance, explore financial indicators and review available evidence.",
                  "Comprenez les performances, explorez les indicateurs financiers et examinez les données disponibles."
                )}
              </p>
            </div>

            <div className="db-preview-control">
              <label htmlFor="dashboard-mode">
                {t("Development preview", "Aperçu de développement")}
              </label>

              <select
                id="dashboard-mode"
                value={mode}
                onChange={(e) =>
                  changeMode(e.target.value as DashboardMode)
                }
              >
                <option value="empty">
                  {t("Empty workspace", "Espace vide")}
                </option>

                <option value="partial">
                  {t("Partial-data demo", "Démo partielle")}
                </option>

                <option value="full">
                  {t("Populated demo", "Démo complète")}
                </option>
              </select>
            </div>
          </section>

          {notice && (
            <div className="db-notice" role="status">
              <Info size={19} />

              <p>{notice}</p>

              <button
                type="button"
                className="db-icon-button"
                onClick={() => setNotice("")}
                aria-label={t("Dismiss", "Fermer")}
              >
                <X size={17} />
              </button>
            </div>
          )}

          {/* FIRST-TIME USER */}

          {isEmpty && (
            <section className="db-get-started">
              <div className="db-start-heading">
                <div className="db-start-icon">
                  <ChartNoAxesCombined size={27} />
                </div>

                <div>
                  <h2>
                    {t(
                      "Prepare your first financial review",
                      "Préparez votre première analyse financière"
                    )}
                  </h2>

                  <p>
                    {t(
                      "Complete your company information and upload financial records to begin.",
                      "Complétez les informations de votre entreprise et importez les documents financiers."
                    )}
                  </p>
                </div>
              </div>

              <div className="db-start-steps">
                <div className="db-start-step">
                  <span>01</span>

                  <h3>
                    {t("Company information", "Informations de l'entreprise")}
                  </h3>

                  <p>
                    {t(
                      "Set your company and accounting preferences.",
                      "Configurez votre entreprise et vos paramètres comptables."
                    )}
                  </p>

                  <Link to="/onboarding" className="db-text-button">
                    {t("Complete profile", "Compléter le profil")}
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="db-start-step">
                  <span>02</span>

                  <h3>
                    {t("Upload documents", "Importer des documents")}
                  </h3>

                  <p>
                    {t(
                      "Provide your balance sheet and financial statements.",
                      "Fournissez votre bilan et vos états financiers."
                    )}
                  </p>

                  <button
                    type="button"
                    className="db-text-button"
                    onClick={uploadDocuments}
                  >
                    {t("Upload files", "Importer")}
                    <ArrowRight size={16} />
                  </button>
                </div>

                <div className="db-start-step">
                  <span>03</span>

                  <h3>
                    {t("Explore diagnostics", "Explorer les diagnostics")}
                  </h3>

                  <p>
                    {t(
                      "Results become available after validation.",
                      "Les résultats deviennent disponibles après validation."
                    )}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* DEMO INFORMATION */}

          {!isEmpty && (
            <div className="db-demo-banner">
              <Info size={17} />

              <span>
                {t(
                  "Fictional demonstration data — not a real company assessment.",
                  "Données fictives de démonstration — aucune évaluation réelle."
                )}
              </span>
            </div>
          )}

          {isPartial && (
            <div className="db-notice">
              <AlertTriangle size={21} />

              <p>
                {t(
                  "Partial evidence: income statement available. Liquidity, leverage and cash balance indicators remain unavailable.",
                  "Données partielles : compte de résultat disponible. Les indicateurs de liquidité, d'endettement et de trésorerie restent indisponibles."
                )}
              </p>

              <button
                type="button"
                className="db-secondary-button"
                onClick={uploadDocuments}
              >
                {t("Add documents", "Ajouter des documents")}
              </button>
            </div>
          )}

          {/* KPI CARDS */}

          <section className="db-kpi-grid">
            {metrics.map((metric) => {
              const available =
                isFull ||
                (isPartial && metric.availableInPartial);

              return (
                <article className="db-card db-kpi" key={metric.id}>
                  <div className="db-kpi-top">
                    <span>{metric.label[language]}</span>

                    <button
                      type="button"
                      className="db-icon-button"
                      aria-label={
                        t("Calculation details:", "Détails du calcul :") +
                        " " +
                        metric.label[language]
                      }
                      onClick={() => setSelectedMetric(metric)}
                    >
                      <Info size={16} />
                    </button>
                  </div>

                  <div className="db-kpi-value">
                    {available
                      ? formatMetric(metric, language)
                      : "—"}

                    {available && metric.unit === "currency" && (
                      <small>{sampleCompany.currency}</small>
                    )}
                  </div>

                  <div className="db-kpi-bottom">
                    {available ? (
                      isFull && metric.change ? (
                        <>
                          <span className="db-comparison">
                            {Number.parseFloat(metric.change) > 0 ? "+" : ""}
                            {metric.change}
                          </span>

                          <small>{t("vs FY 2024", "vs 2024")}</small>
                        </>
                      ) : (
                        <small>
                          {t("FY 2025 indicator", "Indicateur 2025")}
                        </small>
                      )
                    ) : (
                      <small>
                        {t("Awaiting evidence", "Données en attente")}
                      </small>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          {/* KPI CALCULATION DETAILS */}

          {selectedMetric && (
            <section
              className="db-card db-metric-details"
              aria-label={t("Calculation details", "Détails du calcul")}
            >
              <div className="db-card-header">
                <h2>
                  {selectedMetric.label[language]}
                </h2>

                <button
                  type="button"
                  className="db-icon-button"
                  aria-label={t("Close details", "Fermer les détails")}
                  onClick={() => setSelectedMetric(null)}
                >
                  <X size={20} />
                </button>
              </div>

              <p>{selectedMetric.explanation[language]}</p>

              <div className="db-formula">
                {selectedMetric.formula[language]}
              </div>

              <small>
                {t("Required evidence:", "Justificatifs requis :")}{" "}
                {selectedMetric.source[language]}
              </small>
            </section>
          )}

          {/* FINANCIAL CHARTS */}

          <section className="db-chart-grid">
            <article className="db-card db-performance-card">
              <div className="db-card-header">
                <div>
                  <h2>
                    {t("Financial performance", "Performance financière")}
                  </h2>

                  <p>
                    {t(
                      "Revenue, operating expenses and cash flow",
                      "Chiffre d'affaires, charges et flux de trésorerie"
                    )}
                  </p>
                </div>

                {!isEmpty && (
                  <span className="db-period">
                    {isFull ? "2021–2025" : "2025"}
                  </span>
                )}
              </div>

              {isEmpty ? (
                <div className="db-empty-chart">
                  <ChartNoAxesCombined size={37} />

                  <h3>
                    {t(
                      "Financial performance unavailable",
                      "Performance financière indisponible"
                    )}
                  </h3>

                  <p>
                    {t(
                      "Charts will appear after financial records are validated.",
                      "Les graphiques apparaîtront après validation des documents."
                    )}
                  </p>

                  <button
                    type="button"
                    className="db-secondary-button"
                    onClick={uploadDocuments}
                  >
                    {t("Upload statements", "Importer les états financiers")}
                  </button>
                </div>
              ) : (
                <div className="db-chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart
                      data={chartData}
                      margin={{
                        top: 15,
                        right: 10,
                        left: -10,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke={dark ? "#39343e" : "#e9e7e4"}
                      />

                      <XAxis
                        dataKey="year"
                        tick={{ fontSize: 12, fill: dark ? "#bbb6c0" : "#65616a" }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        tickFormatter={(value) => `${value}M`}
                        tick={{ fontSize: 12, fill: dark ? "#bbb6c0" : "#65616a" }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        formatter={(value) =>
                          `${Number(value).toLocaleString(
                            language === "fr" ? "fr-FR" : "en-GB"
                          )}M MAD`
                        }
                        contentStyle={{
                          backgroundColor: dark ? "#24202b" : "#ffffff",
                          border: dark ? "1px solid #39343e" : "1px solid #dfdedc",
                          borderRadius: "9px",
                          color: dark ? "#f7f3ec" : "#1d1724",
                        }}
                        labelStyle={{
                          color: dark ? "#f7f3ec" : "#1d1724",
                        }}
                      />

                      <Legend wrapperStyle={{ fontSize: 12 }} />

                      <Bar
                        dataKey="revenue"
                        name={t("Revenue", "Chiffre d'affaires")}
                        fill={dark ? "#42a5a7" : "#0e6f73"}
                        radius={[3, 3, 0, 0]}
                        maxBarSize={32}
                      />

                      <Bar
                        dataKey="expenses"
                        name={t("Operating expenses", "Charges d'exploitation")}
                        fill="#d9b783"
                        radius={[3, 3, 0, 0]}
                        maxBarSize={32}
                      />

                      {isFull && (
                        <Line
                          type="monotone"
                          dataKey="cashFlow"
                          name={t("Operating cash flow", "Flux opérationnels")}
                          stroke={dark ? "#f7f3ec" : "#1d1724"}
                          strokeWidth={2.5}
                          dot={{ r: 3 }}
                        />
                      )}
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="db-card db-position-card">
              <div className="db-card-header">
                <div>
                  <h2>
                    {t("Financial position", "Structure financière")}
                  </h2>

                  <p>
                    {t(
                      "Assets, liabilities and equity",
                      "Actifs, passifs et capitaux propres"
                    )}
                  </p>
                </div>
              </div>

              {isFull ? (
                <div className="db-position-content">
                  <p className="db-muted">
                    {t("Total assets", "Total actif")}
                  </p>

                  <strong className="db-position-value">
                    {money(sampleFinancials.assets)}
                  </strong>

                  <div className="db-stacked-bar">
                    <span
                      style={{
                        width:
                          sampleFinancials.currentAssets /
                          sampleFinancials.assets * 100 + "%",
                        background: "#0e6f73",
                      }}
                    />

                    <span
                      style={{
                        flex: 1,
                        background: "#9dc6c5",
                      }}
                    />
                  </div>

                  <div className="db-position-row">
                    <span>
                      <i style={{ background: "#0e6f73" }} />

                      {t("Current assets", "Actifs courants")}
                    </span>

                    <strong>{money(sampleFinancials.currentAssets)}</strong>
                  </div>

                  <div className="db-position-row">
                    <span>
                      <i style={{ background: "#9dc6c5" }} />

                      {t("Non-current assets", "Actifs non courants")}
                    </span>

                    <strong>{money(sampleFinancials.nonCurrentAssets)}</strong>
                  </div>

                  <div className="db-divider" />

                  <p className="db-muted">
                    {t("Liabilities & equity", "Passifs et capitaux propres")}
                  </p>

                  <strong className="db-position-value">
                    {money(sampleFinancials.liabilities + sampleFinancials.equity)}
                  </strong>

                  <div className="db-stacked-bar">
                    <span
                      style={{
                        width:
                          sampleFinancials.equity /
                          sampleFinancials.assets * 100 + "%",
                        background: "#d9b783",
                      }}
                    />

                    <span
                      style={{
                        flex: 1,
                        background: "#81758c",
                      }}
                    />
                  </div>

                  <div className="db-position-row">
                    <span>
                      <i style={{ background: "#d9b783" }} />
                      {t("Equity", "Capitaux propres")}
                    </span>

                    <strong>{money(sampleFinancials.equity)}</strong>
                  </div>

                  <div className="db-position-row">
                    <span>
                      <i style={{ background: "#81758c" }} />
                      {t("Liabilities", "Passifs")}
                    </span>

                    <strong>{money(sampleFinancials.liabilities)}</strong>
                  </div>
                </div>
              ) : (
                <div className="db-empty-chart">
                  <Building2 size={32} />

                  <h3>
                    {t("Balance sheet required", "Bilan requis")}
                  </h3>

                  <p>
                    {t(
                      "Financial position cannot be displayed without balance sheet evidence.",
                      "La structure financière nécessite les données du bilan."
                    )}
                  </p>
                </div>
              )}
            </article>
          </section>

          {/* EXECUTIVE SUMMARY */}

          {!isEmpty && (
            <section className="db-executive-summary">
              <div className="db-summary-icon">
                <ChartNoAxesCombined size={23} />
              </div>

              <div>
                <p className="db-eyebrow">
                  {t("Executive summary · Demo", "Synthèse financière · Démo")}
                </p>

                <h2>
                  {isFull
                    ? t(
                        "Revenue is growing while cash balances have declined.",
                        "Le chiffre d'affaires progresse tandis que la trésorerie diminue."
                      )
                    : t(
                        "Profitability information is available, but the financial review remains incomplete.",
                        "Les informations de rentabilité sont disponibles, mais l'analyse reste incomplète."
                      )}
                </h2>

                <p>
                  {isFull
                    ? t(
                        "The example shows positive revenue growth and operating cash flow. Review the causes of the cash balance decrease before drawing conclusions.",
                        "Cet exemple présente une croissance du chiffre d'affaires et des flux opérationnels positifs. Analysez les causes de la baisse de trésorerie avant de conclure."
                      )
                    : t(
                        "Additional statements are necessary for liquidity and solvency analysis.",
                        "Des états financiers supplémentaires sont nécessaires pour analyser la liquidité et la solvabilité."
                      )}
                </p>
              </div>
            </section>
          )}

          {/* FIVE DIAGNOSTIC MODULES */}

          <section className="db-diagnostic-section">
            <div className="db-section-header">
              <div>
                <h2>
                  {t("Financial diagnostics", "Diagnostics financiers")}
                </h2>

                <p>
                  {t(
                    "Five independent analytical perspectives.",
                    "Cinq perspectives analytiques indépendantes."
                  )}
                </p>
              </div>

              <button
                type="button"
                className="db-text-button"
                onClick={() => navigatePreview("Diagnostics")}
              >
                {t("View all", "Voir tout")}
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="db-diagnostic-grid">
              {diagnostics.map((diagnostic, index) => {
                const Icon = diagnosticIcons[index];

                const value = isFull
                  ? diagnostic.fullValue
                  : isPartial
                    ? diagnostic.partialValue
                    : null;

                const indicator = isFull
                  ? diagnostic.fullIndicator
                  : diagnostic.partialIndicator;

                const requiresReview =
                  diagnostic.id === "fraud-detection" && value;

                const status = requiresReview
                  ? t("Review needed", "À examiner")
                  : value
                    ? t("Demo indicator", "Indicateur démo")
                    : t("Unavailable", "Indisponible");

                return (
                  <article
                    className="db-card db-diagnostic-card"
                    key={diagnostic.id}
                  >
                    <div className="db-diagnostic-top">
                      <div className="db-diagnostic-icon">
                        <Icon size={20} />
                      </div>

                      <span
                        className={`db-status ${
                          requiresReview
                            ? "db-status-warning"
                            : value
                              ? "db-status-teal"
                              : "db-status-neutral"
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <h3>{diagnostic.title[language]}</h3>

                    <p className="db-diagnostic-description">
                      {diagnostic.description[language]}
                    </p>

                    <strong className="db-diagnostic-value">
                      {value || "—"}
                    </strong>

                    <p className="db-diagnostic-indicator">
                      {value && indicator
                        ? indicator[language]
                        : diagnostic.missing[language]}
                    </p>

                    <button
                      type="button"
                      className="db-diagnostic-link"
                      onClick={() =>
                        navigatePreview(diagnostic.title[language])
                      }
                    >
                      {t("Explore diagnostic", "Explorer le diagnostic")}
                      <ArrowUpRight size={15} />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* DATA QUALITY AND ATTENTION CENTER */}

          <section className="db-bottom-grid">
            <article className="db-card">
              <div className="db-card-header">
                <div>
                  <h2>
                    {t("Data quality & readiness", "Qualité et disponibilité")}
                  </h2>

                  <p>
                    {t(
                      "Review the available financial evidence.",
                      "Examinez les justificatifs financiers disponibles."
                    )}
                  </p>
                </div>

                <Database size={23} className="db-teal-text" />
              </div>

              <div className="db-readiness-grid">
                <div>
                  <strong>{documentStats.received}</strong>

                  <span>
                    {t("Received", "Reçus")}
                  </span>
                </div>

                <div>
                  <strong>{documentStats.validated}</strong>

                  <span>
                    {t("Validated", "Validés")}
                  </span>
                </div>

                <div>
                  <strong>{documentStats.pending}</strong>

                  <span>
                    {t("Pending", "En attente")}
                  </span>
                </div>
              </div>

              <div className="db-readiness-label">
                <span>
                  {t("Document validation", "Validation documentaire")}
                </span>

                <strong>
                  {documentStats.received > 0
                    ? `${Math.round(
                        documentStats.validated /
                        documentStats.received * 100
                      )}%`
                    : "—"}
                </strong>
              </div>

              <div
                className="db-readiness-bar"
                role="progressbar"
                aria-label={t("Document validation", "Validation documentaire")}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  documentStats.received > 0
                    ? Math.round(
                        documentStats.validated /
                        documentStats.received * 100
                      )
                    : 0
                }
              >
                <span
                  style={{
                    width: documentStats.received > 0
                      ? `${documentStats.validated /
                          documentStats.received * 100}%`
                      : "0%",
                  }}
                />
              </div>

              <div className="db-data-row">
                <span>
                  {t("Accounting framework", "Référentiel comptable")}
                </span>

                <strong>
                  {isEmpty ? "—" : "CGNC · Demo"}
                </strong>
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
                type="button"
                className="db-secondary-button db-full-button"
                onClick={() => navigatePreview(t("Documents", "Documents"))}
              >
                {t("Manage documents", "Gérer les documents")}
                <ArrowRight size={16} />
              </button>
            </article>

            <article className="db-card" id="db-attention">
              <div className="db-card-header">
                <div>
                  <h2>
                    {t("Attention center", "Points d'attention")}
                  </h2>

                  <p>
                    {t(
                      "Financial observations and missing evidence.",
                      "Observations financières et données manquantes."
                    )}
                  </p>
                </div>

                <Bell size={22} className="db-teal-text" />
              </div>

              <div className="db-alert-list">
                <div className="db-alert">
                  <div className="db-alert-icon db-alert-warning">
                    <AlertTriangle size={18} />
                  </div>

                  <div>
                    <h3>
                      {isEmpty || isPartial
                        ? t("Financial records required", "Documents financiers requis")
                        : t("Review cash balance movement", "Examiner la variation de trésorerie")}
                    </h3>

                    <p>
                      {isEmpty || isPartial
                        ? t(
                            "Additional documents are needed for a complete financial review.",
                            "Des documents supplémentaires sont nécessaires pour une analyse complète."
                          )
                        : t(
                            "The fictional cash balance declined by 4.2%. Review supporting cash flow records.",
                            "La trésorerie fictive a diminué de 4,2 %. Examiner les justificatifs des flux."
                          )}
                    </p>
                  </div>
                </div>

                {!isEmpty && (
                  <div className="db-alert">
                    <div className="db-alert-icon">
                      <CircleCheck size={18} />
                    </div>

                    <div>
                      <h3>
                        {t("Income statement available", "Compte de résultat disponible")}
                      </h3>

                      <p>
                        {t(
                          "Revenue and net profit can be displayed in this demonstration.",
                          "Le chiffre d'affaires et le résultat net sont disponibles dans cette démonstration."
                        )}
                      </p>
                    </div>
                  </div>
                )}

                {isFull && (
                  <div className="db-alert">
                    <div className="db-alert-icon db-alert-warning">
                      <ShieldAlert size={18} />
                    </div>

                    <div>
                      <h3>
                        {t("Unusual observations", "Observations inhabituelles")}
                      </h3>

                      <p>
                        {t(
                          "Three fictional observations require human review. They do not establish fraud.",
                          "Trois observations fictives nécessitent une revue humaine. Elles ne constituent pas une preuve de fraude."
                        )}
                      </p>
                    </div>
                  </div>
                )}

                <div className="db-alert">
                  <div className="db-alert-icon">
                    <Clock size={18} />
                  </div>

                  <div>
                    <h3>
                      {t("Bankruptcy assessment unavailable", "Évaluation de défaillance indisponible")}
                    </h3>

                    <p>
                      {t(
                        "Model eligibility and supporting evidence have not been established.",
                        "L'admissibilité du modèle et les justificatifs ne sont pas établis."
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </section>

          {/* RECENT ACTIVITY */}

          <section className="db-card db-activity">
            <div className="db-card-header">
              <div>
                <h2>
                  {t("Recent activity & reports", "Activités récentes et rapports")}
                </h2>

                <p>
                  {t(
                    "Latest financial documents and analytical activity.",
                    "Derniers documents financiers et activités analytiques."
                  )}
                </p>
              </div>

              <button
                type="button"
                className="db-text-button"
                onClick={() => navigatePreview(t("Reports", "Rapports"))}
              >
                {t("View all", "Voir tout")}
                <ChevronRight size={17} />
              </button>
            </div>

            {isEmpty ? (
              <p className="db-no-activity">
                {t(
                  "No documents or diagnostic reports yet.",
                  "Aucun document ni rapport de diagnostic."
                )}
              </p>
            ) : (
              <div className="db-table-wrapper">
                <table className="db-table">
                  <thead>
                    <tr>
                      <th>{t("Document / Activity", "Document / Activité")}</th>
                      <th>{t("Type", "Type")}</th>
                      <th>{t("Activity date", "Date d'activité")}</th>
                      <th>{t("Status", "Statut")}</th>
                      <th>{t("Action", "Action")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(isPartial
                      ? recentActivity.slice(0, 1)
                      : recentActivity
                    ).map((item) => (
                      <tr key={item.name}>
                        <td>
                          <div className="db-table-document">
                            <FileText size={18} />
                            {item.name}
                          </div>
                        </td>

                        <td>{item.type[language]}</td>

                        <td>
                          {new Intl.DateTimeFormat(language, {
                            dateStyle: "medium",
                            timeZone: "UTC",
                          }).format(new Date(item.date))}
                        </td>

                        <td>
                          <span className="db-status db-status-teal">
                            {item.status[language]}
                          </span>
                        </td>

                        <td>
                          <button
                            type="button"
                            className="db-text-button"
                            onClick={() => navigatePreview(item.name)}
                          >
                            {t("Open", "Ouvrir")}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="db-footer">
            <span>© 2026 Financial Risk Intelligence</span>

            <span>
              {t(
                "Evidence-backed financial intelligence.",
                "Intelligence financière fondée sur les données."
              )}
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
