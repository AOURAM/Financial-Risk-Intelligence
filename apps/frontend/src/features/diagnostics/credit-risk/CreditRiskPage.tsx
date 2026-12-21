import { useEffect, useRef, useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CircleCheck,
  Clock,
  FileText,
  Info,
  ShieldCheck,
  Upload,
  Wallet,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import DashboardPage from "../../dashboard/DashboardPage";

import {
  sampleCompany,
} from "../../dashboard/dashboardData";

import type {
  Language,
  DashboardMode,
} from "../../dashboard/dashboardData";

import {
  useCompanyStore,
} from "../../companies/companyStore";

import {
  creditDimensions,
  creditIndicators,
  coreCreditIds,
  creditFieldLabels,
  demoFacilities,
  demoMaturities,
  getCreditFacts,
  calculateCreditIndicator,
  formatCreditValue,
} from "./creditRiskData";

import type {
  CreditDimension,
  CreditIndicator,
} from "./creditRiskData";

import "../financial-health/financial-health.css";
import "./credit-risk.css";

export default function CreditRiskPage() {
  return (
    <DashboardPage
      section="credit-risk"
      renderContent={language => (
        <CreditRiskWorkspace language={language} />
      )}
    />
  );
}

function CreditRiskWorkspace({
  language,
}: {
  language: Language;
}) {
  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const [params, setParams] = useSearchParams();

  const preview = params.get("preview");

  const mode: DashboardMode =
    preview === "full" || preview === "partial"
      ? preview
      : "empty";

  const isDemo = mode !== "empty";

  const contractual =
    mode === "full" &&
    params.get("contractual") === "1";

  const { companies, selectedCompanyId } =
    useCompanyStore();

  const company =
    companies.find(
      item =>
        item.id === selectedCompanyId &&
        item.status === "active"
    ) ||
    companies.find(
      item => item.status === "active"
    );

  const companyName = isDemo
    ? sampleCompany.name
    : company?.legalName ||
      t("Your company", "Votre entreprise");

  const currency = isDemo
    ? sampleCompany.currency
    : company?.currencyOther ||
      company?.currency ||
      "—";

  const [selectedYear, setSelectedYear] =
    useState("2025");

  const years =
    mode === "full"
      ? ["2025", "2024", "2023"]
      : ["2025"];

  const year = years.includes(selectedYear)
    ? selectedYear
    : "2025";

  const extended = contractual && year === "2025";

  const [dimension, setDimension] =
    useState<CreditDimension | "overview">("overview");

  const [detail, setDetail] =
    useState<CreditIndicator | null>(null);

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

  const facts = getCreditFacts(
    year,
    mode,
    extended
  );

  const valueOf = (indicator: CreditIndicator) =>
    calculateCreditIndicator(indicator, facts);

  const money = (value: number | undefined) =>
    formatCreditValue(
      value ?? null,
      "money",
      language
    );

  const availableCount = creditIndicators.filter(
    indicator => valueOf(indicator) !== null
  ).length;

  const unavailableCount =
    creditIndicators.length - availableCount;

  const coverage = Math.round(
    availableCount / creditIndicators.length * 100
  );

  const visibleIndicators =
    dimension === "overview"
      ? coreCreditIds.map(
          id => creditIndicators.find(
            item => item.id === id
          )!
        )
      : creditIndicators.filter(
          item => item.dimension === dimension
        );

  const uploadPath = company
    ? `/documents?company=${encodeURIComponent(company.id)}&upload=1`
    : "/documents?upload=1";

  const documentsPath = isDemo
    ? `/documents?preview=${mode}`
    : "/documents";

  const tooltipStyle = {
    background: "var(--db-surface)",
    border: "1px solid var(--db-border)",
    color: "var(--db-ink)",
    borderRadius: 8,
  };

  function toggleContractual() {
    const next = new URLSearchParams(params);

    if (contractual) {
      next.delete("contractual");
    } else {
      next.set("contractual", "1");
      setSelectedYear("2025");
    }

    setDetail(null);
    setParams(next);
  }

  function changeDimension(
    next: CreditDimension | "overview"
  ) {
    setDimension(next);
    setDetail(null);
  }

  function missingReason(indicator: CreditIndicator) {
    const missing = indicator.fields.filter(
      field => facts[field] === undefined
    );

    return missing.length
      ? `${t("Missing", "Manquant")}: ${
          missing
            .map(field => creditFieldLabels[field][language])
            .join(", ")
        }`
      : t(
          "Calculation conditions not satisfied.",
          "Conditions de calcul non satisfaites."
        );
  }

  function unavailable(message: string) {
    return (
      <div className="fh-unavailable-chart">
        <BarChart3 size={28} />

        <strong>
          {t("Insufficient evidence", "Données insuffisantes")}
        </strong>

        <p>{message}</p>

        <Link className="fh-link" to={documentsPath}>
          {t("Review documents", "Consulter les documents")}
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const debtService =
    extended &&
    facts.scheduledPrincipal !== undefined &&
    facts.scheduledInterest !== undefined
      ? facts.scheduledPrincipal +
        facts.scheduledInterest
      : undefined;

  const repaymentData = [
    {
      name: t("Available cash flow", "Flux disponibles"),
      available: facts.cfads,
    },
    {
      name: t("Debt service", "Service de la dette"),
      service: debtService,
    },
  ];

  const hasStructure =
    facts.equity !== undefined &&
    facts.liabilities !== undefined &&
    facts.debt !== undefined &&
    facts.debt >= 0 &&
    facts.liabilities >= facts.debt &&
    facts.equity >= 0 &&
    facts.equity + facts.liabilities > 0;

  return (
    <div className="fri-financial-health fri-credit-risk">

      {/* Page header */}

      <div className="fh-breadcrumb">
        {t(
          "Workspace / Diagnostics / Credit Risk",
          "Espace de travail / Diagnostics / Risque de crédit"
        )}
      </div>

      <header className="fh-page-header">

        <div>
          <h1>
            {t("Credit Risk", "Risque de crédit")}
          </h1>

          <p className="cr-page-description">
            {t(
              "Understand financial obligations, repayment capacity and credit exposure.",
              "Comprendre les obligations financières, la capacité de remboursement et l'exposition au crédit."
            )}
          </p>

          <div className="fh-context">
            <strong>{companyName}</strong>
            <span>{isDemo ? `FY ${year}` : "—"}</span>
            <span>{currency}</span>
          </div>
        </div>

        <div className="fh-header-actions">

          {isDemo && (
            <select
              aria-label={t("Reporting year", "Exercice")}
              value={year}
              onChange={event => {
                setSelectedYear(event.target.value);
                setDetail(null);
              }}
            >
              {years.map(item => (
                <option key={item} value={item}>
                  FY {item}
                </option>
              ))}
            </select>
          )}

          <Link
            to={uploadPath}
            className="db-primary-button"
          >
            <Upload size={16} />
            {t("Upload documents", "Importer des documents")}
          </Link>

        </div>
      </header>

      {/* Demo identification */}

      {isDemo && (
        <div className="fh-demo-banner cr-demo-banner">
          <Info size={17} />

          <span>
            {extended
              ? t(
                  "Fictional financial and contractual demonstration.",
                  "Démonstration financière et contractuelle fictive."
                )
              : t(
                  "Fictional data — not a real credit assessment.",
                  "Données fictives — aucune évaluation réelle du crédit."
                )}
          </span>

          {mode === "full" && (
            <button
              type="button"
              className="fh-link"
              onClick={toggleContractual}
            >
              {contractual
                ? t(
                    "Financial statements only",
                    "États financiers uniquement"
                  )
                : t(
                    "Explore contractual demo",
                    "Explorer la démo contractuelle"
                  )}
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      )}

      {/* Empty workspace */}

      {!isDemo ? (
        <section className="fh-card cr-empty">

          <div className="cr-empty-icon">
            <ShieldCheck size={34} />
          </div>

          <h2>
            {t(
              "Build your first credit assessment.",
              "Préparez votre première analyse de crédit."
            )}
          </h2>

          <p>
            {t(
              "Add financial statements and supporting debt records. Indicators will become available when the required inputs are verified.",
              "Ajoutez les états financiers et les justificatifs de dette. Les indicateurs seront disponibles après vérification des données nécessaires."
            )}
          </p>

          <div className="cr-empty-documents">

            {[
              t("Balance sheet", "Bilan"),
              t("Income statement", "Compte de résultat"),
              t("Cash flow statement", "Tableau des flux"),
              t("Debt repayment schedules", "Échéanciers de dette"),
            ].map(item => (
              <div key={item}>
                <FileText size={18} />
                {item}
              </div>
            ))}

          </div>

          <Link
            to={uploadPath}
            className="db-primary-button"
          >
            <Upload size={16} />
            {t("Upload documents", "Importer des documents")}
          </Link>

          <small>
            {t(
              "Automatic extraction and verification will be connected during backend implementation.",
              "L'extraction et la vérification automatiques seront connectées lors du développement du backend."
            )}
          </small>

        </section>
      ) : (
        <>

          {/* Executive assessment */}

          <section className="fh-executive">

            <div className="fh-executive-main">

              <div className="fh-executive-copy">

                <div className="fh-eyebrow">
                  {t("Credit assessment", "Évaluation du crédit")}
                  {" · "} FY {year}
                </div>

                <h2>
                  {extended
                    ? t(
                        "Explore repayment capacity and debt exposure.",
                        "Explorez la capacité de remboursement et l'exposition à la dette."
                      )
                    : t(
                        "Understand the credit position before drawing conclusions.",
                        "Comprenez la situation de crédit avant de tirer des conclusions."
                      )}
                </h2>

                <p>
                  {extended
                    ? t(
                        "Fictional contractual evidence supports additional calculations. Payment history and collateral eligibility remain unavailable.",
                        "Les données contractuelles fictives permettent des calculs supplémentaires. L'historique des paiements et les garanties restent indisponibles."
                      )
                    : t(
                        "Available financial indicators provide a preliminary view. Additional repayment and contractual evidence is required.",
                        "Les indicateurs disponibles offrent une première analyse. Des justificatifs contractuels supplémentaires sont nécessaires."
                      )}
                </p>

                <div className="cr-executive-actions">
                  <a
                    className="db-primary-button"
                    href="#cr-assessment"
                  >
                    {t("View assessment", "Voir l'évaluation")}
                    <ArrowRight size={15} />
                  </a>

                  <Link
                    className="cr-outline-button"
                    to={documentsPath}
                  >
                    {t("Review evidence", "Examiner les justificatifs")}
                  </Link>
                </div>

              </div>

              <div className="fh-executive-coverage">

                <span>
                  {t("Assessment coverage", "Couverture de l'analyse")}
                </span>

                <strong className="fh-coverage-value">
                  {coverage}<small>%</small>
                </strong>

                <div className="fh-coverage-track">
                  <div style={{ width: `${coverage}%` }} />
                </div>

                <span>
                  {t("Indicator availability", "Disponibilité des indicateurs")}
                </span>

                <span>
                  {t("Not a credit score", "Ce n'est pas un score de crédit")}
                </span>

              </div>
            </div>

            <div className="fh-executive-bottom">

              <div>
                <Activity size={20} />

                <strong>
                  {availableCount}{" "}
                  {t("Calculable indicators", "Indicateurs calculables")}
                </strong>

                <p>
                  {t("Supported by available inputs", "Données disponibles")}
                </p>
              </div>

              <div>
                <AlertTriangle size={20} />

                <strong>
                  {unavailableCount}{" "}
                  {t("Unavailable indicators", "Indicateurs indisponibles")}
                </strong>

                <p>
                  {t("Additional evidence required", "Justificatifs nécessaires")}
                </p>
              </div>

              <div>
                <ShieldCheck size={20} />

                <strong>
                  {t("Credit rating unavailable", "Notation indisponible")}
                </strong>

                <p>
                  {t("No validated credit model", "Aucun modèle validé")}
                </p>
              </div>

            </div>
          </section>

          {/* Dimension navigation */}

          <nav
            className="fh-dimensions"
            aria-label={t("Credit dimensions", "Dimensions du crédit")}
          >

            <button
              type="button"
              aria-pressed={dimension === "overview"}
              className={
                dimension === "overview"
                  ? "fh-dimension-active"
                  : ""
              }
              onClick={() => changeDimension("overview")}
            >
              {t("Overview", "Vue d'ensemble")}
            </button>

            {creditDimensions.map(item => (
              <button
                key={item.id}
                type="button"
                aria-pressed={dimension === item.id}
                className={
                  dimension === item.id
                    ? "fh-dimension-active"
                    : ""
                }
                onClick={() => changeDimension(item.id)}
              >
                {item.label[language]}
              </button>
            ))}

          </nav>

          {/* Key credit indicators */}

          <div className="fh-section-title">
            <div>
              <h2>
                {dimension === "overview"
                  ? t("Key credit indicators", "Indicateurs clés de crédit")
                  : creditDimensions.find(
                      item => item.id === dimension
                    )?.label[language]}
              </h2>

              <p>
                {t(
                  "Calculated from available financial evidence.",
                  "Calculés à partir des données financières disponibles."
                )}
              </p>
            </div>
          </div>

          <div className="fh-metrics-grid">

            {visibleIndicators.map(indicator => {
              const value = valueOf(indicator);

              return (
                <article
                  className="fh-card fh-metric-card"
                  key={indicator.id}
                >

                  <div className="fh-metric-top">
                    <span>{indicator.label[language]}</span>
                    <Activity size={17} />
                  </div>

                  <strong className="fh-metric-value">
                    {formatCreditValue(
                      value,
                      indicator.unit,
                      language
                    )}
                  </strong>

                  <span
                    className={`fh-status ${
                      value === null
                        ? "fh-status-warning"
                        : "fh-status-ready"
                    }`}
                  >
                    {value === null
                      ? t("Unavailable", "Indisponible")
                      : t("Calculable", "Calculable")}
                  </span>

                  <p>
                    {value === null
                      ? missingReason(indicator)
                      : indicator.explanation[language]}
                  </p>

                  <div className="fh-metric-footer">
                    <span>
                      {indicator.source[language]}
                    </span>

                    <button
                      type="button"
                      className="fh-link"
                      onClick={() => setDetail(indicator)}
                    >
                      {t("View calculation", "Voir le calcul")}
                      <ArrowRight size={13} />
                    </button>
                  </div>

                </article>
              );
            })}

          </div>

          {/* Main financial diagrams */}

          {(dimension === "overview" ||
            dimension === "repayment" ||
            dimension === "leverage") && (

            <div className="fh-chart-grid">

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t("Repayment capacity", "Capacité de remboursement")}
                  </h2>

                  <p>
                    {t(
                      "Available cash flow and scheduled debt service",
                      "Flux disponibles et service contractuel de la dette"
                    )}{" · MAD M"}
                  </p>
                </div>

                {extended ? (
                  <>
                    <div className="cr-repayment-values">

                      <div>
                        <span>CFADS</span>
                        <strong>{money(facts.cfads)}</strong>
                      </div>

                      <div>
                        <span>
                          {t("Debt service", "Service de la dette")}
                        </span>
                        <strong>{money(debtService)}</strong>
                      </div>

                    </div>

                    <div className="fh-chart">

                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >

                        <BarChart data={repaymentData}>

                          <CartesianGrid
                            vertical={false}
                            stroke="var(--db-border)"
                          />

                          <XAxis
                            dataKey="name"
                            stroke="var(--db-muted)"
                            tickLine={false}
                            fontSize={11}
                          />

                          <YAxis
                            stroke="var(--db-muted)"
                            tickLine={false}
                            fontSize={11}
                          />

                          <Tooltip
                            contentStyle={tooltipStyle}
                          />

                          <Bar
                            dataKey="available"
                            name="CFADS"
                            fill="var(--db-teal)"
                            maxBarSize={65}
                            radius={[5, 5, 0, 0]}
                          />

                          <Bar
                            dataKey="service"
                            name={t("Debt service", "Service de la dette")}
                            fill="var(--db-gold)"
                            maxBarSize={65}
                            radius={[5, 5, 0, 0]}
                          />

                        </BarChart>
                      </ResponsiveContainer>

                    </div>

                    <p className="cr-chart-note">
                      {t(
                        "CFADS is a separate fictional input, not assumed to equal operating cash flow.",
                        "Le CFADS est une donnée fictive distincte des flux opérationnels."
                      )}
                    </p>
                  </>
                ) : unavailable(
                  t(
                    "A debt repayment schedule and eligible cash flow inputs are required.",
                    "Un échéancier de remboursement et des flux éligibles sont nécessaires."
                  )
                )}

              </section>

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t("Capital structure", "Structure du capital")}
                  </h2>

                  <p>FY {year}</p>
                </div>

                {hasStructure ? (
                  <>

                    <div className="fh-position-block">

                      <span>
                        {t("Financial debt", "Dette financière")}
                      </span>

                      <strong>{money(facts.debt)}</strong>

                    </div>

                    <div className="fh-stacked-bar cr-capital-bar">

                      {[
                        {
                          amount: facts.equity!,
                          color: "fh-bar-gold",
                        },
                        {
                          amount: facts.debt!,
                          color: "fh-bar-teal",
                        },
                        {
                          amount: facts.liabilities! - facts.debt!,
                          color: "fh-bar-plum",
                        },
                      ].map(item => (
                        <span
                          key={item.color}
                          className={item.color}
                          style={{
                            width: `${
                              item.amount /
                              (facts.equity! + facts.liabilities!) *
                              100
                            }%`,
                          }}
                        />
                      ))}

                    </div>

                    {[
                      {
                        label: t("Equity", "Capitaux propres"),
                        amount: facts.equity!,
                        color: "fh-dot-gold",
                      },
                      {
                        label: t("Financial debt", "Dette financière"),
                        amount: facts.debt!,
                        color: "fh-dot-teal",
                      },
                      {
                        label: t("Other liabilities", "Autres passifs"),
                        amount: facts.liabilities! - facts.debt!,
                        color: "fh-dot-plum",
                      },
                    ].map(item => (
                      <div
                        key={item.color}
                        className="fh-position-line cr-capital-line"
                      >
                        <span>
                          <i className={`fh-dot ${item.color}`} />
                          {item.label}
                        </span>

                        <b>{money(item.amount)}</b>
                      </div>
                    ))}

                    <div className="cr-capital-total">
                      <span>
                        {t("Total financing", "Financement total")}
                      </span>

                      <strong>
                        {money(facts.equity! + facts.liabilities!)}
                      </strong>
                    </div>

                  </>
                ) : unavailable(
                  t(
                    "Comparable balance sheet figures are required.",
                    "Des données de bilan comparables sont nécessaires."
                  )
                )}

              </section>

            </div>
          )}

          {/* Debt portfolio */}

          {(dimension === "overview" ||
            dimension === "exposure") && (

            <section className="fh-card">

              <div className="fh-card-heading fh-heading-row">

                <div>
                  <h2>
                    {t("Debt portfolio", "Portefeuille de dettes")}
                  </h2>

                  <p>
                    {t(
                      "Outstanding facilities and repayment maturity",
                      "Financements en cours et échéances"
                    )}
                  </p>
                </div>

                {dimension === "overview" && (
                  <button
                    type="button"
                    className="fh-link"
                    onClick={() => changeDimension("exposure")}
                  >
                    {t("View portfolio", "Voir le portefeuille")}
                    <ArrowRight size={15} />
                  </button>
                )}

              </div>

              {extended ? (
                <>

                  <div className="cr-portfolio-summary">

                    <div>
                      <span>
                        {t("Total outstanding", "Encours total")}
                      </span>
                      <strong>{money(facts.debt)}</strong>
                    </div>

                    <div>
                      <span>
                        {t("Credit facilities", "Financements")}
                      </span>
                      <strong>{demoFacilities.length}</strong>
                    </div>

                    <div>
                      <span>
                        {t("Due within 12 months", "Échéances sous 12 mois")}
                      </span>
                      <strong>{money(facts.shortTermDebt)}</strong>
                    </div>

                  </div>

                  <div className="cr-maturities">

                    <h3>
                      {t("Maturity profile", "Profil des échéances")}
                    </h3>

                    {demoMaturities.map(item => (
                      <div
                        className="cr-maturity-row"
                        key={item.period}
                      >
                        <span>{item.period}</span>

                        <div className="cr-maturity-track">
                          <div
                            style={{
                              width: `${
                                item.amount / facts.debt! * 100
                              }%`,
                            }}
                          />
                        </div>

                        <strong>{money(item.amount)}</strong>
                      </div>
                    ))}

                  </div>

                  <div className="fh-table-wrapper">

                    <table className="fh-table">

                      <thead>
                        <tr>
                          <th>{t("Facility", "Financement")}</th>
                          <th>{t("Lender", "Prêteur")}</th>
                          <th>{t("Outstanding", "Encours")}</th>
                          <th>{t("Interest rate", "Taux")}</th>
                          <th>{t("Maturity", "Échéance")}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {demoFacilities.map(item => (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.id}</strong>
                              <small>{item.type[language]}</small>
                            </td>

                            <td>
                              {t("Lender", "Prêteur")} {item.lender}
                            </td>

                            <td>{money(item.outstanding)}</td>

                            <td>
                              {formatCreditValue(
                                item.rate,
                                "percent",
                                language
                              )}

                              <small>
                                {item.variable
                                  ? t("Variable", "Variable")
                                  : t("Fixed", "Fixe")}
                              </small>
                            </td>

                            <td>{item.maturity}</td>
                          </tr>
                        ))}
                      </tbody>

                    </table>

                  </div>
                </>
              ) : unavailable(
                t(
                  "Aggregate debt may be reported, but individual facilities and contractual maturities are unavailable.",
                  "La dette totale peut être disponible, mais les financements individuels et les échéances sont indisponibles."
                )
              )}

            </section>
          )}

          {/* Payment behaviour */}

          {dimension === "payment" && (
            <section className="fh-card">

              <div className="fh-card-heading">
                <h2>
                  {t("Payment history", "Historique des paiements")}
                </h2>
              </div>

              {unavailable(
                t(
                  "Actual payment records are required. Financial statements and loan schedules alone cannot establish on-time payment behaviour.",
                  "Les données de paiements réels sont nécessaires. Les états financiers et les échéanciers ne suffisent pas."
                )
              )}

            </section>
          )}

          {/* Detailed credit indicator table */}

          <section
            id="cr-assessment"
            className="fh-card"
          >

            <div className="fh-card-heading">
              <h2>
                {t("Credit assessment details", "Détails de l'évaluation")}
              </h2>

              <p>
                {t(
                  "Review available indicators, calculation methods and missing evidence.",
                  "Consultez les indicateurs, les méthodes de calcul et les données manquantes."
                )}
              </p>
            </div>

            <div className="fh-table-wrapper">

              <table className="fh-table">

                <thead>
                  <tr>
                    <th>{t("Indicator", "Indicateur")}</th>
                    <th>{t("Value", "Valeur")}</th>
                    <th>{t("Availability", "Disponibilité")}</th>
                    <th>{t("Evidence", "Justificatifs")}</th>
                    <th>{t("Calculation", "Calcul")}</th>
                  </tr>
                </thead>

                <tbody>

                  {(dimension === "overview"
                    ? creditIndicators
                    : visibleIndicators
                  ).map(indicator => {
                    const value = valueOf(indicator);

                    return (
                      <tr key={indicator.id}>

                        <td>
                          <strong>
                            {indicator.label[language]}
                          </strong>
                        </td>

                        <td>
                          {formatCreditValue(
                            value,
                            indicator.unit,
                            language
                          )}
                        </td>

                        <td>
                          <span
                            className={`fh-status ${
                              value === null
                                ? "fh-status-warning"
                                : "fh-status-ready"
                            }`}
                          >
                            {value === null
                              ? t("Unavailable", "Indisponible")
                              : t("Calculable", "Calculable")}
                          </span>
                        </td>

                        <td>{indicator.source[language]}</td>

                        <td>
                          <button
                            type="button"
                            className="fh-link"
                            onClick={() => setDetail(indicator)}
                          >
                            {t("Details", "Détails")}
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

          {/* Explainable calculation evidence */}

          {detail && (
            <section
              ref={evidenceRef}
              tabIndex={-1}
              className="fh-card fh-evidence-panel"
            >

              <div className="fh-heading-row">

                <div>
                  <div className="fh-eyebrow">
                    {t("Calculation evidence", "Justificatifs du calcul")}
                  </div>

                  <h2>{detail.label[language]}</h2>
                </div>

                <button
                  className="fh-icon-button"
                  type="button"
                  aria-label={t("Close details", "Fermer")}
                  onClick={() => setDetail(null)}
                >
                  <X size={18} />
                </button>

              </div>

              <div className="fh-evidence-value">
                <strong>
                  {formatCreditValue(
                    valueOf(detail),
                    detail.unit,
                    language
                  )}
                </strong>
              </div>

              <div className="fh-evidence-grid">

                <div>
                  <h3>
                    {t("What this indicator measures", "Interprétation")}
                  </h3>

                  <p>{detail.explanation[language]}</p>

                  <h3>{t("Formula", "Formule")}</h3>

                  <div className="fh-formula">
                    {detail.formula}
                  </div>
                </div>

                <div>
                  <h3>{t("Required inputs", "Données requises")}</h3>

                  <div className="fh-source-list">
                    {detail.fields.map(field => (
                      <div
                        className="fh-source-row"
                        key={field}
                      >
                        <span>
                          {creditFieldLabels[field][language]}
                        </span>

                        <strong>{money(facts[field])}</strong>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              <div className="fh-source-note">
                <Info size={19} />

                <div>

                  <strong>
                    {valueOf(detail) === null
                      ? t("Missing evidence", "Justificatifs manquants")
                      : t("Fictional source data", "Données sources fictives")}
                  </strong>

                  <p>
                    {valueOf(detail) === null
                      ? missingReason(detail)
                      : `${detail.source[language]} · FY ${year}`}
                  </p>

                </div>
              </div>

            </section>
          )}

          {/* Evidence readiness */}

          <div className="fh-bottom-grid">

            <section className="fh-card">

              <div className="fh-card-heading">
                <h2>
                  {t("Attention center", "Points d'attention")}
                </h2>

                <p>
                  {t(
                    "Review evidence before concluding.",
                    "Examiner les justificatifs avant de conclure."
                  )}
                </p>
              </div>

              <div className="fh-observation">

                {extended
                  ? <CircleCheck size={19} />
                  : <AlertTriangle size={19} />}

                <div>
                  <strong>
                    {t("Repayment evidence", "Justificatifs de remboursement")}
                  </strong>

                  <p>
                    {extended
                      ? t(
                          "Available in the contractual demonstration.",
                          "Disponibles dans la démonstration contractuelle."
                        )
                      : t(
                          "Debt service calculations require additional records.",
                          "Des données supplémentaires sont nécessaires."
                        )}
                  </p>
                </div>

              </div>

              <div className="fh-observation">

                <Clock size={19} />

                <div>
                  <strong>
                    {t("Payment history unavailable", "Historique des paiements indisponible")}
                  </strong>

                  <p>
                    {t(
                      "No actual missed or completed payments have been established.",
                      "Aucun paiement effectué ou manqué n'a été établi."
                    )}
                  </p>
                </div>

              </div>

              <div className="fh-observation">

                <Wallet size={19} />

                <div>
                  <strong>
                    {t("Collateral not assessed", "Garanties non évaluées")}
                  </strong>

                  <p>
                    {t(
                      "Eligible valuations and secured debt evidence are required.",
                      "Des évaluations éligibles et des justificatifs de dette garantie sont nécessaires."
                    )}
                  </p>
                </div>

              </div>

            </section>

            <section className="fh-card">

              <div className="fh-card-heading">
                <h2>
                  {t("Data quality & readiness", "Qualité et disponibilité des données")}
                </h2>
              </div>

              <div className="fh-readiness-grid">

                <div>
                  <strong>{creditIndicators.length}</strong>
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
                  {t("Indicator coverage", "Couverture des indicateurs")}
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
                    "Coverage represents data availability, not the company's creditworthiness or probability of default.",
                    "La couverture représente la disponibilité des données, et non la solvabilité ou la probabilité de défaut."
                  )}
                </p>
              </div>

              <Link
                className="fh-manage-documents"
                to={documentsPath}
              >
                {t("Manage documents", "Gérer les documents")}
                <ArrowRight size={15} />
              </Link>

            </section>

          </div>

        </>
      )}

    </div>
  );
}