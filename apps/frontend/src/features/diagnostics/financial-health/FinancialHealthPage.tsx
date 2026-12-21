
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  BarChart3,
  CircleCheck,
  FileText,
  FolderOpen,
  Info,
  ShieldCheck,
  Upload,
  Wallet,
  TrendingUp,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

import DashboardPage from "../../dashboard/DashboardPage";

import {
  sampleCompany,
  performance,
} from "../../dashboard/dashboardData";

import type {
  Language,
  DashboardMode,
} from "../../dashboard/dashboardData";

import { useCompanyStore } from "../../companies/companyStore";

import {
  dimensions,
  indicators,
  coreIndicatorIds,
  fieldLabels,
  getFacts,
  calculateIndicator,
  formatValue,
  formatChange,
} from "./financialHealthData";

import type {
  Dimension,
  Indicator,
} from "./financialHealthData";

import "./financial-health.css";

export default function FinancialHealthPage() {
  return (
    <DashboardPage
      section="financial-health"
      renderContent={(language) => (
        <FinancialHealthWorkspace language={language} />
      )}
    />
  );
}

function FinancialHealthWorkspace({
  language,
}: {
  language: Language;
}) {
  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const [params] = useSearchParams();

  const preview = params.get("preview");

  const mode: DashboardMode =
    preview === "full" || preview === "partial"
      ? preview
      : "empty";

  const isDemo = mode !== "empty";

  const { companies, selectedCompanyId } = useCompanyStore();

  const company =
    companies.find(
      c => c.id === selectedCompanyId && c.status === "active"
    ) ||
    companies.find(c => c.status === "active");

  const companyName = isDemo
    ? sampleCompany.name
    : company?.legalName || t("Your company", "Votre entreprise");

  const currency = isDemo
    ? sampleCompany.currency
    : company?.currencyOther || company?.currency || "—";

  const framework = isDemo
    ? sampleCompany.framework
    : company?.frameworkOther || company?.framework || "—";

  const years = mode === "full"
    ? ["2025", "2024", "2023"]
    : ["2025"];

  const [selectedYear, setSelectedYear] = useState("2025");

  const year = years.includes(selectedYear)
    ? selectedYear
    : "2025";

  const [dimension, setDimension] =
    useState<Dimension | "overview">("overview");

  const [detail, setDetail] =
    useState<Indicator | null>(null);

  const evidenceRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (detail) {
      evidenceRef.current?.focus();
      evidenceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [detail]);

  const facts = getFacts(year, mode);

  const previousFacts =
    mode === "full"
      ? getFacts(String(Number(year) - 1), mode)
      : {};

  const selectedDimension = dimensions.find(
    item => item.id === dimension
  );

  const currentIndicators =
    dimension === "overview"
      ? coreIndicatorIds.map(
          id => indicators.find(item => item.id === id)!
        )
      : indicators.filter(
          item => item.dimension === dimension
        );

  const tableIndicators =
    dimension === "overview"
      ? currentIndicators
      : indicators.filter(
          item => item.dimension === dimension
        );

  const availableCount = indicators.filter(
    indicator => calculateIndicator(indicator, facts) !== null
  ).length;

  const unavailableCount = indicators.length - availableCount;

  const coverage = Math.round(
    (availableCount / indicators.length) * 100
  );

  const uploadPath = company
    ? `/documents?company=${encodeURIComponent(company.id)}&upload=1`
    : "/documents?upload=1";

  const documentsPath =
    mode === "full" ? "/documents?preview=full" : "/documents";

  const historicalData =
    mode === "full"
      ? performance
          .filter(item =>
            Number(item.year) >= 2023 &&
            Number(item.year) <= Number(year)
          )
          .map(item => {
            const historicalFacts = getFacts(item.year, mode);

            return {
              year: item.year,
              revenue: historicalFacts.revenue ?? null,
              profit: historicalFacts.netProfit ?? null,
              cashFlow: historicalFacts.operatingCashFlow ?? null,
            };
          })
      : [];

  function indicatorValue(indicator: Indicator) {
    return calculateIndicator(indicator, facts);
  }

  function missingReason(indicator: Indicator) {
    const missing = indicator.fields.filter(
      field => facts[field] === undefined
    );

    if (missing.length) {
      return `${t("Missing", "Manquant")}: ${
        missing.map(field => fieldLabels[field][language]).join(", ")
      }`;
    }

    return t(
      "Calculation conditions are not satisfied.",
      "Les conditions de calcul ne sont pas satisfaites."
    );
  }

  function openDetails(indicator: Indicator) {
    setDetail(indicator);
  }

  function IndicatorCard({ indicator }: { indicator: Indicator }) {
    const value = indicatorValue(indicator);

    const previous = calculateIndicator(
      indicator,
      previousFacts
    );

    return (
      <article className="fh-card fh-metric-card">
        <div className="fh-metric-top">
          <span>{indicator.label[language]}</span>
          <Activity size={17} />
        </div>

        <strong className="fh-metric-value">
          {formatValue(value, indicator.unit, language)}
        </strong>

        {value !== null ? (
          <span
            className="fh-change"
          >
            {previous !== null
              ? `${formatChange(value, previous, indicator.unit, language)} · ${Number(year) - 1}`
              : t("No comparable prior value", "Pas de valeur antérieure comparable")}
          </span>
        ) : (
          <span className="fh-status fh-status-warning">
            {t("Unavailable", "Indisponible")}
          </span>
        )}

        <p>
          {value === null
            ? missingReason(indicator)
            : indicator.explanation[language]}
        </p>

        <div className="fh-metric-footer">
          <span>{indicator.source[language]}</span>

          <button
            type="button"
            className="fh-link"
            onClick={() => openDetails(indicator)}
          >
            {t("View calculation", "Voir le calcul")}
            <ArrowRight size={13} />
          </button>
        </div>
      </article>
    );
  }

  function UnavailableChart() {
    return (
      <div className="fh-unavailable-chart">
        <BarChart3 size={30} />
        <strong>
          {t("Insufficient comparable history", "Historique comparable insuffisant")}
        </strong>
        <p>
          {t(
            "Additional comparable financial records are required.",
            "Des données financières comparables supplémentaires sont nécessaires."
          )}
        </p>
      </div>
    );
  }

  function OverviewCharts() {
    const hasHistory = historicalData.filter(
      item => item.revenue !== null
    ).length >= 2;

    const hasPosition =
      facts.assets !== undefined &&
      facts.assets > 0 &&
      facts.currentAssets !== undefined &&
      facts.equity !== undefined &&
      facts.liabilities !== undefined &&
      Math.abs(
        facts.assets - facts.equity - facts.liabilities
      ) < 0.001;

    return (
      <div className="fh-chart-grid">
        <section className="fh-card">
          <div className="fh-card-heading">
            <h2>
              {t(
                "Revenue & cash flow evolution",
                "Évolution des revenus et des flux"
              )}
            </h2>
            <p>{t("Comparable annual values", "Valeurs annuelles comparables")} · MAD M</p>
          </div>

          {hasHistory ? (
            <>
              <div className="fh-chart-legend">
                <span>
                  <i className="fh-dot fh-dot-teal" />
                  {t("Revenue", "Chiffre d'affaires")}
                </span>
                <span>
                  <i className="fh-dot fh-dot-gold" />
                  {t("Operating cash flow", "Flux opérationnels")}
                </span>
              </div>

              <div className="fh-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={historicalData}
                    barGap={7}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--db-border)"
                    />

                    <XAxis
                      dataKey="year"
                      tickLine={false}
                      axisLine={false}
                      stroke="var(--db-muted)"
                      fontSize={12}
                    />

                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      stroke="var(--db-muted)"
                      fontSize={11}
                      width={45}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "var(--db-surface)",
                        border: "1px solid var(--db-border)",
                        color: "var(--db-ink)",
                        borderRadius: 7,
                      }}
                      labelStyle={{ color: "var(--db-ink)" }}
                    />

                    <Bar
                      dataKey="revenue"
                      name={t("Revenue", "Chiffre d'affaires")}
                      fill="var(--db-teal)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />

                    <Bar
                      dataKey="cashFlow"
                      name={t("Operating cash flow", "Flux opérationnels")}
                      fill="var(--db-gold)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <UnavailableChart />
          )}
        </section>

        <section className="fh-card">
          <div className="fh-card-heading">
            <h2>{t("Financial structure", "Structure financière")}</h2>
            <p>FY {year}</p>
          </div>

          {hasPosition ? (
            <>
              <div className="fh-position-block">
                <span>{t("Total assets", "Total actif")}</span>
                <strong>
                  {formatValue(facts.assets!, "money", language)}
                </strong>

                <div className="fh-stacked-bar">
                  <span
                    className="fh-bar-teal"
                    style={{
                      width: `${facts.currentAssets! / facts.assets! * 100}%`,
                    }}
                  />
                  <span
                    className="fh-bar-mist"
                    style={{
                      width: `${(facts.assets! - facts.currentAssets!) / facts.assets! * 100}%`,
                    }}
                  />
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-teal" />
                    {t("Current assets", "Actifs courants")}
                  </span>
                  <b>
                    {formatValue(facts.currentAssets!, "money", language)}
                  </b>
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-mist" />
                    {t("Non-current assets", "Actifs non courants")}
                  </span>
                  <b>
                    {formatValue(
                      facts.assets! - facts.currentAssets!,
                      "money",
                      language
                    )}
                  </b>
                </div>
              </div>

              <div className="fh-position-block">
                <span>
                  {t("Liabilities & equity", "Passifs et capitaux propres")}
                </span>

                <strong>
                  {formatValue(
                    facts.liabilities! + facts.equity!,
                    "money",
                    language
                  )}
                </strong>

                <div className="fh-stacked-bar">
                  <span
                    className="fh-bar-gold"
                    style={{
                      width: `${facts.equity! / facts.assets! * 100}%`,
                    }}
                  />
                  <span
                    className="fh-bar-plum"
                    style={{
                      width: `${facts.liabilities! / facts.assets! * 100}%`,
                    }}
                  />
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-gold" />
                    {t("Equity", "Capitaux propres")}
                  </span>
                  <b>
                    {formatValue(facts.equity!, "money", language)}
                  </b>
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-plum" />
                    {t("Liabilities", "Passifs")}
                  </span>
                  <b>
                    {formatValue(facts.liabilities!, "money", language)}
                  </b>
                </div>
              </div>
            </>
          ) : (
            <div className="fh-unavailable-chart">
              <FolderOpen size={29} />
              <strong>
                {t("Balance sheet data unavailable", "Données du bilan indisponibles")}
              </strong>
              <p>
                {t(
                  "Financial position cannot be displayed without reconciled balance sheet figures.",
                  "La situation financière nécessite des données de bilan réconciliées."
                )}
              </p>
            </div>
          )}
        </section>
      </div>
    );
  }

  function DimensionChart() {
    const trendIndicator =
      currentIndicators.find(indicator => {
        const values = historicalData.filter(item =>
          calculateIndicator(
            indicator,
            getFacts(item.year, mode)
          ) !== null
        );

        return values.length >= 2;
      });

    const trendData = trendIndicator
      ? historicalData.map(item => ({
          year: item.year,
          value: calculateIndicator(
            trendIndicator,
            getFacts(item.year, mode)
          ),
        }))
      : [];

    return (
      <section className="fh-card">
        <div className="fh-card-heading">
          <h2>
            {trendIndicator
              ? trendIndicator.label[language]
              : t("Historical evolution", "Évolution historique")}
          </h2>

          <p>
            {t("Comparable annual reporting periods", "Périodes annuelles comparables")}
          </p>
        </div>

        {trendIndicator ? (
          <div className="fh-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 15, right: 20, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--db-border)"
                />

                <XAxis
                  dataKey="year"
                  stroke="var(--db-muted)"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="var(--db-muted)"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "var(--db-surface)",
                    border: "1px solid var(--db-border)",
                    color: "var(--db-ink)",
                  }}
                  labelStyle={{ color: "var(--db-ink)" }}
                />

                <Line
                  dataKey="value"
                  name={trendIndicator.label[language]}
                  type="linear"
                  stroke="var(--db-teal)"
                  strokeWidth={2.5}
                  connectNulls={false}
                  dot={{ r: 4, fill: "var(--db-teal)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <UnavailableChart />
        )}
      </section>
    );
  }

  return (
    <div className="fri-financial-health">

      {/* PAGE HEADER */}

      <div className="fh-breadcrumb">
        {t("Diagnostics", "Diagnostics")} /{" "}
        {t("Financial Health", "Santé financière")}
        {selectedDimension && ` / ${selectedDimension.label[language]}`}
      </div>

      <div className="fh-page-header">
        <div>
          <h1>{t("Financial Health", "Santé financière")}</h1>

          <div className="fh-context">
            <strong>{companyName}</strong>

            <span>{isDemo ? `FY ${year}` : company?.latestPeriod || "—"}</span>

            <span>{currency}</span>
            <span>{framework}</span>

            <span>
              {isDemo
                ? t("Individual statements", "Comptes individuels")
                : company?.scope === "individual"
                  ? t("Individual statements", "Comptes individuels")
                  : company?.scope === "consolidated"
                    ? t("Consolidated", "Consolidé")
                    : "—"}
            </span>
          </div>
        </div>

        <div className="fh-header-actions">
          {isDemo && (
            <select
              value={year}
              aria-label={t("Reporting period", "Période comptable")}
              onChange={e => {
                setSelectedYear(e.target.value);
                setDetail(null);
              }}
            >
              {years.map(item => (
                <option key={item} value={item}>
                  {t("FY", "Exercice")} {item}
                </option>
              ))}
            </select>
          )}

          {isDemo && (
            <a
              className="db-primary-button"
              href="#fh-indicator-table"
            >
              <FileText size={16} />
              {t("View assessment", "Voir l'évaluation")}
            </a>
          )}
        </div>
      </div>

      {isDemo && (
        <div className="fh-demo-banner">
          <Info size={17} />
          {t(
            "Fictional demonstration data — not a real financial assessment.",
            "Données fictives — il ne s'agit pas d'une évaluation réelle."
          )}
        </div>
      )}

      {/* EMPTY STATE */}

      {mode === "empty" ? (
        <section className="fh-card fh-empty-state">
          <div className="fh-empty-icon">
            <Activity size={36} />
          </div>

          <h2>
            {t(
              "Your financial assessment starts here.",
              "Votre évaluation financière commence ici."
            )}
          </h2>

          <p>
            {t(
              "Add financial statements and complete document validation to make supported financial indicators available.",
              "Ajoutez vos états financiers et terminez leur validation pour obtenir les indicateurs disponibles."
            )}
          </p>

          <div className="fh-empty-requirements">
            {[
              [
                t("Balance sheet", "Bilan"),
                t("Liquidity and capital structure", "Liquidité et structure financière"),
              ],
              [
                t("Income statement", "Compte de résultat"),
                t("Profitability and revenue", "Rentabilité et revenus"),
              ],
              [
                t("Cash flow statement", "Tableau des flux"),
                t("Cash generation and cash flow quality", "Génération de trésorerie"),
              ],
            ].map(([title, description]) => (
              <div className="fh-requirement" key={title}>
                <FileText size={22} />

                <div>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </div>

                <span className="fh-status">
                  {t("Awaiting verified data", "Données vérifiées attendues")}
                </span>
              </div>
            ))}
          </div>

          <Link
            to={company ? uploadPath : "/companies"}
            className="db-primary-button"
          >
            <Upload size={17} />
            {company
              ? t("Upload financial documents", "Importer les documents")
              : t("Add a company", "Ajouter une entreprise")}
          </Link>

          <small className="fh-empty-note">
            {t(
              "No real financial calculations are connected in this frontend preview.",
              "Les calculs financiers réels ne sont pas encore connectés."
            )}
          </small>
        </section>
      ) : (
        <>
          {/* EXECUTIVE ASSESSMENT */}

          <section className="fh-executive">
            <div className="fh-executive-main">
              <div className="fh-executive-copy">
                <div className="fh-eyebrow">
                  {t("Executive financial assessment", "Évaluation financière de synthèse")} · FY {year}
                </div>

                <h2>
                  {mode === "partial"
                    ? t(
                        "Profitability information is available. Further evidence is needed.",
                        "Les données de rentabilité sont disponibles. Des pièces complémentaires sont nécessaires."
                      )
                    : t(
                        "Understand performance, liquidity and financial structure.",
                        "Comprenez la performance, la liquidité et la structure financière."
                      )}
                </h2>

                <p>
                  {t(
                    "Review the available indicators for this reporting period. Conclusions remain limited to the supplied demonstration inputs.",
                    "Consultez les indicateurs disponibles pour cette période. Les conclusions restent limitées aux données de démonstration."
                  )}
                </p>
              </div>

              <div className="fh-executive-coverage">
                <span>{t("Assessment coverage", "Couverture de l'évaluation")}</span>

                <div className="fh-coverage-value">
                  {availableCount}
                  <small> / {indicators.length}</small>
                </div>

                <span>
                  {t("Preview indicators calculable", "Indicateurs de démonstration calculables")}
                </span>

                <div className="fh-coverage-track">
                  <div style={{ width: `${coverage}%` }} />
                </div>
              </div>
            </div>

            <div className="fh-executive-bottom">
              <div>
                <CircleCheck size={19} />
                <strong>{t("Available indicators", "Indicateurs disponibles")}</strong>
                <p>
                  {availableCount}{" "}
                  {t(
                    "indicators have the required sample inputs.",
                    "indicateurs disposent des données nécessaires."
                  )}
                </p>
              </div>

              <div>
                <AlertTriangle size={19} />
                <strong>{t("Areas to review", "Points à examiner")}</strong>
                <p>
                  {t(
                    "Review period changes and the underlying calculation inputs.",
                    "Examinez les évolutions et les données de calcul."
                  )}
                </p>
              </div>

              <div>
                <ShieldCheck size={19} />
                <strong>{t("Evidence limitations", "Limites des données")}</strong>
                <p>
                  {unavailableCount}{" "}
                  {t(
                    "indicators cannot be calculated from this sample.",
                    "indicateurs ne peuvent pas être calculés."
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* PARTIAL DATA NOTICE */}

          {mode === "partial" && (
            <div className="fh-warning-banner">
              <AlertTriangle size={20} />
              <div>
                <strong>
                  {t("Partial financial information", "Informations financières partielles")}
                </strong>
                <p>
                  {t(
                    "Only sample income statement information is available. Other indicators remain unavailable rather than estimated.",
                    "Seules les données du compte de résultat sont disponibles. Les autres indicateurs restent indisponibles."
                  )}
                </p>
              </div>
            </div>
          )}

          {/* DIMENSION NAVIGATION */}

          <nav className="fh-dimensions" aria-label={t("Financial dimensions", "Dimensions financières")}>
            <button
              className={dimension === "overview" ? "fh-dimension-active" : ""}
              aria-pressed={dimension === "overview"}
              onClick={() => {
                setDimension("overview");
                setDetail(null);
              }}
            >
              {t("Overview", "Vue d'ensemble")}
            </button>

            {dimensions.map(item => (
              <button
                key={item.id}
                className={dimension === item.id ? "fh-dimension-active" : ""}
                aria-pressed={dimension === item.id}
                onClick={() => {
                  setDimension(item.id);
                  setDetail(null);
                }}
              >
                {item.label[language]}
              </button>
            ))}
          </nav>

          {/* KEY INDICATORS */}

          <div className="fh-section-title">
            <div>
              {selectedDimension && (
                <button
                  className="fh-link fh-back"
                  onClick={() => {
                    setDimension("overview");
                    setDetail(null);
                  }}
                >
                  <ArrowLeft size={15} />
                  {t("Back to overview", "Retour à la synthèse")}
                </button>
              )}

              <h2>
                {selectedDimension
                  ? selectedDimension.label[language]
                  : t("Core financial health indicators", "Indicateurs clés de santé financière")}
              </h2>

              <p>
                {selectedDimension
                  ? selectedDimension.description[language]
                  : t(
                      "Financial measures supported by the available inputs.",
                      "Mesures financières appuyées par les données disponibles."
                    )}
              </p>
            </div>
          </div>

          <div className="fh-metrics-grid">
            {currentIndicators.map(indicator => (
              <IndicatorCard
                key={indicator.id}
                indicator={indicator}
              />
            ))}
          </div>

          {/* FINANCIAL CHARTS */}

          {dimension === "overview"
            ? <OverviewCharts />
            : <DimensionChart />}

          {/* COMPARATIVE INDICATOR TABLE */}

          <section
            className="fh-card"
            id="fh-indicator-table"
          >
            <div className="fh-card-heading">
              <h2>
                {t("Detailed financial indicators", "Indicateurs financiers détaillés")}
              </h2>
              <p>
                {t(
                  "Select an indicator to inspect its inputs and calculation.",
                  "Sélectionnez un indicateur pour consulter son calcul."
                )}
              </p>
            </div>

            <div className="fh-table-wrapper">
              <table className="fh-table">
                <thead>
                  <tr>
                    <th>{t("Indicator", "Indicateur")}</th>
                    <th>FY {year}</th>
                    <th>FY {Number(year) - 1}</th>
                    <th>Variation</th>
                    <th>{t("Status", "Statut")}</th>
                    <th>{t("Evidence", "Justificatifs")}</th>
                  </tr>
                </thead>

                <tbody>
                  {tableIndicators.map(indicator => {
                    const value = indicatorValue(indicator);

                    const previous = calculateIndicator(
                      indicator,
                      previousFacts
                    );

                    return (
                      <tr key={indicator.id}>
                        <td>
                          <strong>{indicator.label[language]}</strong>
                          <small>{indicator.source[language]}</small>
                        </td>

                        <td>
                          {formatValue(value, indicator.unit, language)}
                        </td>

                        <td>
                          {formatValue(previous, indicator.unit, language)}
                        </td>

                        <td>
                          {formatChange(value, previous, indicator.unit, language)}
                        </td>

                        <td>
                          <span className={`fh-status ${
                            value === null
                              ? "fh-status-warning"
                              : "fh-status-ready"
                          }`}>
                            {value === null
                              ? t("Unavailable", "Indisponible")
                              : t("Calculable · Demo", "Calculable · Démo")}
                          </span>
                        </td>

                        <td>
                          <button
                            className="fh-link"
                            onClick={() => openDetails(indicator)}
                          >
                            {t("View calculation", "Voir le calcul")}
                            <ArrowRight size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* CALCULATION DETAILS */}

          {detail && (
            <section
              className="fh-card fh-evidence-panel"
              ref={evidenceRef}
              tabIndex={-1}
              aria-labelledby="fh-evidence-title"
            >
              <div className="fh-card-heading fh-heading-row">
                <div>
                  <div className="fh-eyebrow">
                    {t("Calculation & source evidence", "Calcul et justificatifs")}
                  </div>

                  <h2 id="fh-evidence-title">
                    {detail.label[language]}
                  </h2>
                </div>

                <button
                  aria-label={t("Close details", "Fermer les détails")}
                  className="fh-icon-button"
                  onClick={() => setDetail(null)}
                >
                  <X size={21} />
                </button>
              </div>

              <div className="fh-evidence-value">
                <strong>
                  {formatValue(
                    indicatorValue(detail),
                    detail.unit,
                    language
                  )}
                </strong>
                <span className="fh-status">
                  {t("Fictional demonstration", "Démonstration fictive")}
                </span>
              </div>

              <div className="fh-evidence-grid">
                <div>
                  <h3>{t("Definition", "Définition")}</h3>
                  <p>{detail.explanation[language]}</p>

                  <h3>{t("Mathematical formula", "Formule mathématique")}</h3>

                  <div className="fh-formula">
                    {detail.formula}
                  </div>

                  <h3>{t("Methodological limitations", "Limites méthodologiques")}</h3>

                  <p>
                    {indicatorValue(detail) === null
                      ? missingReason(detail)
                      : t(
                          "Interpretation requires compatible periods, accounting scope and verified financial inputs.",
                          "L'interprétation nécessite des périodes, périmètres et données financières compatibles."
                        )}
                  </p>
                </div>

                <div>
                  <h3>{t("Calculation inputs", "Données de calcul")}</h3>

                  <div className="fh-source-list">
                    {detail.fields.map(field => (
                      <div className="fh-source-row" key={field}>
                        <span>{fieldLabels[field][language]}</span>

                        <strong>
                          {formatValue(
                            facts[field] ?? null,
                            "money",
                            language
                          )}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="fh-source-note">
                    <FileText size={17} />

                    <div>
                      <strong>
                        {t("Required source documents", "Documents sources requis")}
                      </strong>
                      <p>{detail.source[language]}</p>

                      <small>
                        {t(
                          "Original source pages and verification records are not connected in demo mode.",
                          "Les pages sources et enregistrements de validation ne sont pas connectés."
                        )}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* OBSERVATIONS AND COVERAGE */}

          <div className="fh-bottom-grid">
            <section className="fh-card">
              <div className="fh-card-heading">
                <h2>
                  {t("Financial observations", "Observations financières")}
                </h2>
                <p>
                  {t("Evidence-based observations", "Observations appuyées par les données")}
                </p>
              </div>

              {facts.revenue !== undefined &&
               facts.previousRevenue !== undefined &&
               facts.previousRevenue > 0 && (
                <div className="fh-observation">
                  <TrendingUp size={20} />

                  <div>
                    <strong>
                      {t("Revenue movement", "Évolution du chiffre d'affaires")}
                    </strong>

                    <p>
                      {formatValue(facts.previousRevenue, "money", language)}
                      {" → "}
                      {formatValue(facts.revenue, "money", language)}
                    </p>

                    <small>
                      {t(
                        "Comparison with the preceding fictional reporting period.",
                        "Comparaison avec la période fictive précédente."
                      )}
                    </small>
                  </div>
                </div>
              )}

              {facts.netProfit !== undefined &&
               facts.revenue !== undefined &&
               facts.revenue > 0 && (
                <div className="fh-observation">
                  <Wallet size={20} />

                  <div>
                    <strong>
                      {t("Net profitability", "Rentabilité nette")}
                    </strong>

                    <p>
                      {formatValue(
                        facts.netProfit / facts.revenue * 100,
                        "percent",
                        language
                      )}
                      {" · "}
                      {formatValue(facts.netProfit, "money", language)}
                    </p>

                    <small>
                      {t(
                        "Net profit relative to reported revenue.",
                        "Résultat net rapporté au chiffre d'affaires."
                      )}
                    </small>
                  </div>
                </div>
              )}

              <div className="fh-observation fh-observation-warning">
                <AlertTriangle size={20} />

                <div>
                  <strong>
                    {t("Additional evidence required", "Données complémentaires requises")}
                  </strong>

                  <p>
                    {unavailableCount}{" "}
                    {t(
                      "preview indicators have incomplete inputs or unsatisfied calculation conditions.",
                      "indicateurs présentent des données incomplètes ou des conditions non satisfaites."
                    )}
                  </p>
                </div>
              </div>
            </section>

            <section className="fh-card">
              <div className="fh-card-heading">
                <h2>
                  {t("Assessment coverage", "Couverture de l'évaluation")}
                </h2>
                <p>
                  {t("Indicator availability", "Disponibilité des indicateurs")}
                </p>
              </div>

              <div className="fh-readiness-grid">
                <div>
                  <strong>{indicators.length}</strong>
                  <span>{t("Preview indicators", "Indicateurs")}</span>
                </div>

                <div>
                  <strong>{availableCount}</strong>
                  <span>{t("Calculable", "Calculables")}</span>
                </div>

                <div>
                  <strong>{unavailableCount}</strong>
                  <span>{t("Unavailable", "Indisponibles")}</span>
                </div>
              </div>

              <div className="fh-progress-label">
                <span>
                  {t("Input coverage", "Couverture des données")}
                </span>
                <strong>{coverage}%</strong>
              </div>

              <div className="fh-progress">
                <div style={{ width: `${coverage}%` }} />
              </div>

              <div className="fh-coverage-note">
                <Info size={17} />
                <p>
                  {t(
                    "This percentage represents sample indicator availability, not a financial health score.",
                    "Ce pourcentage représente la disponibilité des indicateurs, et non un score de santé financière."
                  )}
                </p>
              </div>

              <Link
                to={documentsPath}
                className="fh-manage-documents"
              >
                {mode === "full"
                  ? t("Review demo documents", "Consulter les documents fictifs")
                  : t("Open document workspace", "Ouvrir les documents")}
                <ArrowRight size={16} />
              </Link>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
