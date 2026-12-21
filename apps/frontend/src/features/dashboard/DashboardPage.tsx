import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Building2,
  FolderOpen,
  Activity,
  History,
  SlidersHorizontal,
  FileText,
  ChevronDown,
  ChevronRight,
  Upload,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  AlertTriangle,
  CircleCheck,
  ShieldAlert,
  Clock,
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

import {
  metrics,
  diagnostics,
  performance,
  sampleCompany,
  sampleFinancials,
  sampleDocuments,
  formatMetric,
} from "./dashboardData";

import type {
  Language,
  DashboardMode,
  Metric,
} from "./dashboardData";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";

import "./dashboard.css";

type DashboardProps = {
  section?:
    | "overview"
    | "companies"
    | "documents"
    | "financial-health"
    | "credit-risk"
    | "fraud-detection"
    | "cash-flow"
    | "bankruptcy-risk";

  renderContent?: (language: Language) => ReactNode;
};
export default function DashboardPage({
  section = "overview",
  renderContent,
}: DashboardProps) {

  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("fri-language") === "fr"
        ? "fr"
        : "en";
    } catch {
      return "en";
    }
  });

  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("fri-theme") === "dark";
    } catch {
      return false;
    }
  });

  const [mobileMenu, setMobileMenu] = useState(false);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const [selectedMetric, setSelectedMetric] =
    useState<Metric | null>(null);

  const [mode] = useState<DashboardMode>(() => {
    const preview = new URLSearchParams(
      window.location.search
    ).get("preview");

    return preview === "full" || preview === "partial"
      ? preview
      : "empty";
  });

  const t = (en: string, fr: string) =>
    language === "en" ? en : fr;

  const isFull = mode === "full";
  const isPartial = mode === "partial";
  const isEmpty = mode === "empty";

  const stats = sampleDocuments[mode];
  const financials = sampleFinancials;

  const validation = stats.received
    ? Math.round(
        (stats.validated / stats.received) * 100
      )
    : null;

  const cashDecline = Math.abs(
    ((financials.cash - financials.previousCash) /
      financials.previousCash) *
      100
  ).toFixed(1);

  const overviewMetrics = [
    "liquidity",
    "margin",
    "leverage",
  ].map((id) => metrics.find((metric) => metric.id === id)!);

  const chartData = isFull
    ? performance
    : isPartial
      ? performance.slice(-1)
      : [];

  const chartColors = {
    revenue: dark ? "#42A09E" : "#14595A",
    expenses: "#C8A96A",
    cashFlow: dark ? "#E6EEEC" : "#0B1F21",
    grid: dark ? "#263C3E" : "#E3E6E3",
    tick: dark ? "#9CB0B0" : "#5B6863",
    tooltip: dark ? "#11272A" : "#FFFFFF",
    text: dark ? "#E6EEEC" : "#0B1F21",
  };

  useEffect(() => {
    document.documentElement.lang = language;

    try {
      localStorage.setItem("fri-language", language);
      localStorage.setItem(
        "fri-theme",
        dark ? "dark" : "light"
      );
    } catch {
      // Preferences remain available in memory.
    }
  }, [language, dark]);

const previewModule = (name: string) => {
  if (name === "Documents") {
    navigate(
      isFull
        ? "/documents?preview=full"
        : "/documents"
    );

    setMobileMenu(false);
    return;
  }

  setNotice(
    t(
      `${name} is not connected yet.`,
      `${name} n'est pas encore connecté.`
    )
  );
};

  const scrollToAttention = () => {
    document
      .getElementById("db-attention")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const money = (value: number) =>
    new Intl.NumberFormat(
      language === "fr" ? "fr-FR" : "en-GB",
      {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }
    ).format(value) + "M";

  const documents = [
    {
      name: t("Income statement", "Compte de résultat"),
      status: "validated",
    },
    ...(isFull
      ? [
          {
            name: t("Balance sheet", "Bilan"),
            status: "validated",
          },
          {
            name: t(
              "Cash flow statement",
              "Tableau des flux de trésorerie"
            ),
            status: "pending",
          },
        ]
      : []),
  ];

  return (
    <div
      className={`fri-dashboard ${dark ? "db-dark" : ""} ${
        mobileMenu ? "db-mobile-open" : ""
      }`}
    >
      {mobileMenu && (
        <button
          className="db-mobile-overlay"
          aria-label={t(
            "Close navigation",
            "Fermer la navigation"
          )}
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside className="db-sidebar">
        <Link to="/" className="db-brand">
          <svg
            viewBox="0 0 64 64"
            className="db-logo"
            aria-hidden="true"
          >
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="#123C3D"
              stroke="#C8A96A"
              strokeWidth="1"
            />

            <circle
              cx="32"
              cy="32"
              r="21"
              fill="none"
              stroke="#C8A96A"
              strokeWidth=".8"
            />

            <circle
              cx="32"
              cy="32"
              r="12"
              fill="none"
              stroke="#C8A96A"
              strokeWidth=".8"
            />

            <path
              d="M32 32 L32 2 A30 30 0 0 1 58 17 Z"
              fill="#C8A96A"
            />

            <circle
              cx="32"
              cy="32"
              r="2"
              fill="#F5F3EE"
            />
          </svg>

          <div className="db-brand-text">
            <strong>FRI</strong>
            <span>Financial Risk Intelligence</span>
          </div>
        </Link>

        <nav className="db-navigation">
          <div className="db-nav-heading">
            {t("Workspace", "Espace de travail")}
          </div>

          <Link
            to="/dashboard"
            className={`db-nav-item ${
              section === "overview" ? "db-nav-active" : ""
            }`}
            onClick={() => setMobileMenu(false)}
          >
            <LayoutDashboard size={18} />
            {t("Overview", "Vue d'ensemble")}
          </Link>

          <Link
            to="/companies"
            className={`db-nav-item ${
              section === "companies" ? "db-nav-active" : ""
            }`}
            onClick={() => setMobileMenu(false)}
          >
            <Building2 size={18} />
            {t("Companies", "Entreprises")}
          </Link>

<Link
  to={isFull ? "/documents?preview=full" : "/documents"}
  className={`db-nav-item ${
    section === "documents" ? "db-nav-active" : ""
  }`}
  onClick={() => setMobileMenu(false)}
>
  <FolderOpen size={18} />
  Documents
</Link>

          <div className="db-nav-heading">
            {t(
              "Financial intelligence",
              "Intelligence financière"
            )}
          </div>

          <button
            className="db-nav-item"
            onClick={() =>
              setDiagnosticsOpen(!diagnosticsOpen)
            }
            aria-expanded={diagnosticsOpen}
          >
            <Activity size={18} />
            <span>Diagnostics</span>

            <ChevronDown
              size={14}
              className={
                diagnosticsOpen ? "db-chevron-open" : ""
              }
            />
          </button>

{diagnosticsOpen && (
  <div className="db-subnavigation">

    {diagnostics.map(diagnostic => (
      <button
        key={diagnostic.id}
        aria-current={
          section === diagnostic.id
            ? "page"
            : undefined
        }
        onClick={() => {
          if (
            diagnostic.id === "financial-health" ||
            diagnostic.id === "credit-risk" ||
            diagnostic.id === "fraud-detection"||
            diagnostic.id === "cash-flow" ||
            diagnostic.id === "bankruptcy-risk"
          ) {
            const query = isFull
              ? "?preview=full"
              : isPartial
                ? "?preview=partial"
                : "";

            navigate(
              `/diagnostics/${diagnostic.id}${query}`
            );

            setMobileMenu(false);
            return;
          }

          previewModule(
            diagnostic.title[language]
          );
        }}
      >
        {diagnostic.title[language]}
      </button>
    ))}

  </div>
)}

          <button
            className="db-nav-item"
            onClick={() =>
              previewModule(
                t("Historical analysis", "Analyse historique")
              )
            }
          >
            <History size={18} />
            {t("Historical analysis", "Analyse historique")}
          </button>

          <button
            className="db-nav-item"
            onClick={() =>
              previewModule(t("Simulator", "Simulateur"))
            }
          >
            <SlidersHorizontal size={18} />
            {t("Simulator", "Simulateur")}
          </button>

          <button
            className="db-nav-item"
            onClick={() =>
              previewModule(t("Reports", "Rapports"))
            }
          >
            <FileText size={18} />
            {t("Reports", "Rapports")}
          </button>
        </nav>

        <div className="db-sidebar-footer">
          <strong>
            {isEmpty
              ? t("Your workspace", "Votre espace")
              : t("Demo workspace", "Espace de démonstration")}
          </strong>

          <p>
            {isEmpty
              ? t(
                  "Upload financial documents to begin.",
                  "Importez vos documents pour commencer."
                )
              : t(
                  "All figures shown here are fictional.",
                  "Toutes les données affichées sont fictives."
                )}
          </p>

          {!isEmpty && (
            <p>
              {t(
                "The sample score and mini charts are illustrative.",
                "Le score et les mini-graphiques sont illustratifs."
              )}
            </p>
          )}
        </div>
      </aside>

      {/* MAIN WORKSPACE */}

      <div className="db-workspace">
        <header className="db-header">
          <div className="db-header-left">

            <button
              className="db-icon-button db-mobile-menu"
              aria-label={t("Open menu", "Ouvrir le menu")}
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={21} />
            </button>

            <div className="db-company-heading">
              <strong>
                {isEmpty
                  ? t("Your company", "Votre entreprise")
                  : sampleCompany.name}
              </strong>

              <span>
                {isEmpty
                  ? t(
                      "No reporting period",
                      "Aucune période comptable"
                    )
                  : `FY ${sampleCompany.period} · MAD · ${t(
                      "Individual",
                      "Individuel"
                    )}`}
              </span>
            </div>
          </div>

          <div className="db-header-actions">
<button
  className="db-primary-button db-upload-button"
  onClick={() =>
    navigate(
      isFull
        ? "/documents?preview=full&upload=1"
        : "/documents?upload=1"
    )
  }
>
  <Upload size={16} />

  <span>
    {t("Upload documents", "Importer des documents")}
  </span>
</button>

            <button
              className="db-icon-button"
              onClick={scrollToAttention}
              aria-label={t("Notifications", "Notifications")}
            >
              <Bell size={18} />
              {isFull && <span className="db-notification-dot" />}
            </button>

            <button
              className="db-icon-button"
              onClick={() => setDark(!dark)}
              aria-label={t("Change theme", "Changer le thème")}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="db-language">
              {(["en", "fr"] as Language[]).map((lang) => (
                <button
                  key={lang}
                  className={
                    language === lang ? "db-lang-active" : ""
                  }
                  onClick={() => setLanguage(lang)}
                  aria-pressed={language === lang}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="db-main">
          {notice && (
            <div className="db-notice" role="status">
              <span>{notice}</span>

              <button
                className="db-icon-button"
                onClick={() => setNotice("")}
                aria-label={t("Dismiss", "Fermer")}
              >
                <X size={17} />
              </button>
            </div>
          )}

          {renderContent ? (
            renderContent(language)
          ) : (
            <>
              {/* EXECUTIVE SUMMARY */}

              <section className="db-executive-summary">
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
              </section>

              {/* THREE KPI CARDS */}

              <section className="db-kpi-grid">
                {overviewMetrics.map((metric, index) => {
                  const available =
                    isFull ||
                    (isPartial && metric.availableInPartial);

                  const annotations = [
                    t("Liquidity indicator", "Indicateur de liquidité"),
                    t("Positive margin", "Marge positive"),
                    t("Leverage indicator", "Indicateur d'endettement"),
                  ];

                  const demoPaths = [
                    "M2 34 L20 30 L38 28 L56 23 L76 20 L98 14",
                    "M2 30 C12 30 18 33 28 28 S45 30 55 24 S72 26 82 22 S94 23 98 17",
                    "M2 14 L20 17 L40 21 L60 27 L82 31 L98 33",
                  ];

                  return (
                    <button
                      type="button"
                      className="db-card db-kpi"
                      key={metric.id}
                      onClick={() =>
                        setSelectedMetric(
                          selectedMetric?.id === metric.id
                            ? null
                            : metric
                        )
                      }
                    >
                      <span className="db-kpi-label">
                        {metric.label[language]}
                      </span>

                      <div className="db-kpi-content">
                        <strong className="db-kpi-value">
                          {available
                            ? formatMetric(metric, language)
                            : "—"}
                        </strong>

                        {isFull && (
                          <svg
                            viewBox="0 0 100 45"
                            className="db-sparkline"
                            role="img"
                            aria-label={t(
                              "Illustrative trend",
                              "Tendance illustrative"
                            )}
                          >
                            <path
                              d={demoPaths[index]}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </div>

                      <div className="db-kpi-footer">
                        <span
                          className={
                            available ? "db-positive" : "db-muted"
                          }
                        >
                          <i />
                          {available
                            ? annotations[index]
                            : t("Unavailable", "Indisponible")}
                        </span>

                        <small>
                          {available ? "FY 2025" : "—"}
                        </small>
                      </div>
                    </button>
                  );
                })}
              </section>

              {selectedMetric && (
                <article className="db-card db-metric-details">
                  <div className="db-card-header">
                    <h2>{selectedMetric.label[language]}</h2>

                    <button
                      className="db-icon-button"
                      onClick={() => setSelectedMetric(null)}
                      aria-label={t("Close", "Fermer")}
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <p>{selectedMetric.explanation[language]}</p>
                  <p className="db-formula">
                    {selectedMetric.formula[language]}
                  </p>
                  <small>{selectedMetric.source[language]}</small>
                </article>
              )}

              {/* FINANCIAL CHARTS */}

              <section className="db-chart-grid">
                <article className="db-card">
                  <div className="db-card-header">
                    <div>
                      <h2>
                        {t(
                          "Financial performance",
                          "Performance financière"
                        )}
                      </h2>

                      <p>
                        {t(
                          "Revenue, operating expenses and cash flow",
                          "Chiffre d'affaires, charges et trésorerie"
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
                      <Activity size={30} />
                      {t(
                        "Financial data unavailable",
                        "Données financières indisponibles"
                      )}
                    </div>
                  ) : (
                    <div className="db-chart-container">
                      <ResponsiveContainer width="100%" height={310}>
                        <ComposedChart
                          data={chartData}
                          margin={{
                            top: 12,
                            right: 8,
                            left: 0,
                            bottom: 4,
                          }}
                        >
                          <CartesianGrid
                            vertical={false}
                            stroke={chartColors.grid}
                          />

                          <XAxis
                            dataKey="year"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fill: chartColors.tick,
                              fontSize: 11,
                            }}
                          />

                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value) => `${value}M`}
                            domain={[0, 160]}
                            ticks={[0, 40, 80, 120, 160]}
                            width={52}
                            tick={{
                              fill: chartColors.tick,
                              fontSize: 11,
                            }}
                          />

                          <Tooltip
                            contentStyle={{
                              background: chartColors.tooltip,
                              border: `1px solid ${chartColors.grid}`,
                              color: chartColors.text,
                              borderRadius: 7,
                            }}
                            itemStyle={{ color: chartColors.text }}
                            labelStyle={{ color: chartColors.text }}
                          />

                          <Legend
                            verticalAlign="top"
                            align="left"
                            wrapperStyle={{
                              fontSize: 11,
                              paddingBottom: 18,
                            }}
                          />

                          <Bar
                            dataKey="revenue"
                            name={t("Revenue", "Chiffre d'affaires")}
                            fill={chartColors.revenue}
                            barSize={14}
                            radius={[3, 3, 0, 0]}
                          />

                          <Bar
                            dataKey="expenses"
                            name={t(
                              "Operating expenses",
                              "Charges opérationnelles"
                            )}
                            fill={chartColors.expenses}
                            barSize={14}
                            radius={[3, 3, 0, 0]}
                          />

                          {isFull && (
                            <Line
                              type="monotone"
                              dataKey="cashFlow"
                              name={t(
                                "Operating cash flow",
                                "Flux opérationnels"
                              )}
                              stroke={chartColors.cashFlow}
                              strokeWidth={1.8}
                              dot={{
                                r: 3.5,
                                fill: chartColors.tooltip,
                              }}
                            />
                          )}
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </article>

                {/* FINANCIAL POSITION */}

                <article className="db-card">
                  <div className="db-card-header">
                    <div>
                      <h2>
                        {t("Financial position", "Situation financière")}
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
                      <span className="db-uppercase">
                        {t("Total assets", "Total des actifs")}
                      </span>

                      <div className="db-position-value">
                        {money(financials.assets)} <small>MAD</small>
                      </div>

                      <div className="db-stacked-bar">
                        <span
                          className="db-assets-current"
                          style={{
                            width: `${
                              (financials.currentAssets /
                                financials.assets) * 100
                            }%`,
                          }}
                        />

                        <span className="db-assets-long" />
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-teal" />
                          {t("Current assets", "Actifs courants")}
                        </span>
                        <strong>
                          {money(financials.currentAssets)} MAD
                        </strong>
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-mist" />
                          {t(
                            "Non-current assets",
                            "Actifs non courants"
                          )}
                        </span>
                        <strong>
                          {money(financials.nonCurrentAssets)} MAD
                        </strong>
                      </div>

                      <div className="db-divider" />

                      <span className="db-uppercase">
                        {t(
                          "Liabilities & equity",
                          "Passifs et capitaux propres"
                        )}
                      </span>

                      <div className="db-position-value">
                        {money(financials.liabilities + financials.equity)}
                        {" "}<small>MAD</small>
                      </div>

                      <div className="db-stacked-bar">
                        <span
                          className="db-assets-equity"
                          style={{
                            width: `${
                              (financials.equity /
                                financials.assets) * 100
                            }%`,
                          }}
                        />

                        <span className="db-assets-liabilities" />
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-gold" />
                          {t("Equity", "Capitaux propres")}
                        </span>
                        <strong>{money(financials.equity)} MAD</strong>
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-plum" />
                          {t("Liabilities", "Passifs")}
                        </span>
                        <strong>
                          {money(financials.liabilities)} MAD
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="db-empty-chart">
                      {t(
                        "Balance sheet required",
                        "Bilan requis"
                      )}
                    </div>
                  )}
                </article>
              </section>

              {/* DATA QUALITY AND ATTENTION CENTER */}

              <section className="db-bottom-grid">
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
              </section>

              {/* RECENT ACTIVITY */}

              <section className="db-card">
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
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}