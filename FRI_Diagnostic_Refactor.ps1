# FRI diagnostics source installer — no ZIP required.
# Run from the repository root. Defaults to listing changes only.
# To apply: .\FRI_Diagnostic_Refactor.ps1 -Apply
param(
  [string]$ProjectRoot = (Get-Location).Path,
  [switch]$Apply,
  [switch]$AllowModifiedPages
)
$ErrorActionPreference = 'Stop'
$ProjectRoot = (Resolve-Path -LiteralPath $ProjectRoot).Path
$diagnostics = Join-Path $ProjectRoot 'apps/frontend/src/features/diagnostics'
if (!(Test-Path -LiteralPath $diagnostics -PathType Container)) {
  throw 'Run this script from the Financial-Risk-Intelligence repository root.'
}
$files = [ordered]@{
  'apps/frontend/src/features/diagnostics/credit-risk/CreditRiskPage.tsx' = @'
import DashboardPage from "../../dashboard/DashboardPage";
import type { Language } from "../../dashboard/dashboardData";
import { useCreditRiskWorkspace } from "./useCreditRiskWorkspace";
import CreditRiskHeader from "./components/CreditRiskHeader";
import CreditRiskEmptyState from "./components/CreditRiskEmptyState";
import CreditRiskSummary from "./components/CreditRiskSummary";
import CreditRiskMetrics from "./components/CreditRiskMetrics";
import CreditRiskCharts from "./components/CreditRiskCharts";
import CreditRiskIndicators from "./components/CreditRiskIndicators";
import CreditRiskReadiness from "./components/CreditRiskReadiness";
import "../financial-health/financial-health.css";
import "./credit-risk.css";
import "../diagnostic-refinement.css";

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

function CreditRiskWorkspace({ language }: { language: Language }) {
  const workspace = useCreditRiskWorkspace(language);
  return (
    <div className="fri-financial-health fri-credit-risk fri-refined-diagnostic">
      <CreditRiskHeader workspace={workspace} />
      {workspace.mode === "empty" ? (
        <CreditRiskEmptyState workspace={workspace} />
      ) : (
        <>
          <CreditRiskSummary workspace={workspace} />
          <CreditRiskMetrics workspace={workspace} />
          <CreditRiskCharts workspace={workspace} />
          <CreditRiskIndicators workspace={workspace} />
          <CreditRiskReadiness workspace={workspace} />
        </>
      )}
      
    </div>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskCharts.tsx' = @'
import { ArrowRight } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { demoFacilities, demoMaturities, formatCreditValue } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskCharts({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { changeDimension, debtService, dimension, extended, facts, hasStructure, language, money, repaymentData, t, tooltipStyle, unavailable, year } = workspace;

  return (
    <>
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
                            fill="var(--dr-blue)"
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskEmptyState.tsx' = @'
import { Link } from "react-router-dom";
import { FileText, ShieldCheck, Upload } from "lucide-react";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskEmptyState({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { t, uploadPath } = workspace;

  return (
    <>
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

        <Link className="fh-link dr-demo-link" to="?preview=full&contractual=1">
            {t("Explore fictional demonstration", "Explorer la démonstration fictive")}
          </Link>
        </section>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskHeader.tsx' = @'
import { Link } from "react-router-dom";
import { ArrowRight, Info, Upload } from "lucide-react";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskHeader({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { companyName, contractual, currency, extended, isDemo, mode, setDetail, setSelectedYear, t, toggleContractual, uploadPath, year, years } = workspace;

  return (
    <>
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskIndicators.tsx' = @'
import { ArrowRight, Info, X } from "lucide-react";
import { creditIndicators, creditFieldLabels, formatCreditValue } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskIndicators({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { detail, dimension, evidenceRef, facts, language, missingReason, money, setDetail, t, valueOf, visibleIndicators, year } = workspace;

  return (
    <>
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskMetrics.tsx' = @'
import { creditDimensions, formatCreditValue } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";
import DiagnosticMetricCard from "../../shared/DiagnosticMetricCard";

export default function CreditRiskMetrics({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { dimension, detail, changeDimension, visibleIndicators, valueOf, language, setDetail, t } = workspace;
  const accents = ["teal", "gold", "plum"] as const;
  return (
    <>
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

            {visibleIndicators.map((indicator, index) => {
              const value = valueOf(indicator);
              const selected = detail?.id === indicator.id;
              return (
                <DiagnosticMetricCard
                  key={indicator.id}
                  label={indicator.label[language]}
                  value={formatCreditValue(value, indicator.unit, language)}
                  action={value === null ? t("Evidence required", "Justificatifs requis") : t("View calculation", "Voir le calcul")}
                  accent={accents[index % accents.length]}
                  selected={selected}
                  onSelect={() => setDetail(selected ? null : indicator)}
                />
              );
            })}

          </div>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskReadiness.tsx' = @'
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, CircleCheck, Clock, Info, Wallet } from "lucide-react";
import { creditIndicators } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskReadiness({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { availableCount, coverage, documentsPath, extended, t, unavailableCount } = workspace;

  return (
    <>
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
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/components/CreditRiskSummary.tsx' = @'
import { Link } from "react-router-dom";
import { Activity, AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskSummary({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { availableCount, coverage, documentsPath, extended, t, unavailableCount, year } = workspace;

  return (
    <>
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/credit-risk/useCreditRiskWorkspace.tsx' = @'
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, BarChart3 } from "lucide-react";
import { sampleCompany } from "../../dashboard/dashboardData";
import type { Language, DashboardMode } from "../../dashboard/dashboardData";
import { useCompanyStore } from "../../companies/companyStore";
import { creditIndicators, coreCreditIds, creditFieldLabels, getCreditFacts, calculateCreditIndicator, formatCreditValue } from "./creditRiskData";
import type { CreditDimension, CreditIndicator } from "./creditRiskData";

export function useCreditRiskWorkspace(language: Language) {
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
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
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

  const uploadPath = isDemo
    ? `/documents?preview=${mode}&upload=1`
    : company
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

  return {
    availableCount,
    changeDimension,
    companyName,
    contractual,
    coverage,
    currency,
    debtService,
    detail,
    dimension,
    documentsPath,
    evidenceRef,
    extended,
    facts,
    hasStructure,
    isDemo,
    language,
    missingReason,
    mode,
    money,
    repaymentData,
    setDetail,
    setSelectedYear,
    t,
    toggleContractual,
    tooltipStyle,
    unavailable,
    unavailableCount,
    uploadPath,
    valueOf,
    visibleIndicators,
    year,
    years
  };
}

export type CreditRiskWorkspaceState = ReturnType<typeof useCreditRiskWorkspace>;
'@
  'apps/frontend/src/features/diagnostics/diagnostic-refinement.css' = @'
/* FRI — shared refinements for Financial Health, Credit Risk and Fraud. */
.fri-refined-diagnostic { --dr-blue: #2f5f8f; }
.db-dark .fri-refined-diagnostic { --dr-blue: #86b6df; }
.fri-refined-diagnostic .fh-card { background: var(--db-surface); }
.fri-refined-diagnostic .fh-chart,
.fri-refined-diagnostic .fd-chart { background: transparent; border: 0; box-shadow: none; }
.fri-refined-diagnostic .fh-dimensions { overflow-x: auto; flex-wrap: nowrap; scrollbar-width: thin; }
.fri-refined-diagnostic .fh-dimensions button { white-space: nowrap; flex-shrink: 0; }
.dr-accent-teal { --dr-accent: var(--db-teal); }
.dr-accent-gold { --dr-accent: var(--db-attention); }
.dr-accent-plum { --dr-accent: var(--db-plum); }
.fri-refined-diagnostic .dr-metric {
  display: flex; flex-direction: column; gap: 10px; text-align: left;
  width: 100%; min-width: 0; min-height: 134px; padding: 18px 20px;
  color: var(--db-ink); cursor: pointer; border: 1px solid var(--db-border); border-radius: 9px;
}
.fri-refined-diagnostic .dr-metric:hover { background: var(--db-hover); }
.fri-refined-diagnostic .dr-metric:focus-visible { outline: 2px solid var(--db-teal); outline-offset: -3px; }
.dr-metric-title { display: flex; align-items: center; gap: 9px; font-size: 13px; font-weight: 500; }
.dr-metric-title i { width: 3px; height: 16px; border-radius: 3px; background: var(--dr-accent); flex-shrink: 0; }
.dr-metric-title svg { margin-left: auto; color: var(--db-muted); flex-shrink: 0; }
.dr-rotated { transform: rotate(180deg); }
.dr-metric-value { font-family: "Newsreader", Georgia, serif; font-weight: 400; font-size: clamp(25px, 2.5vw, 34px); line-height: 1.2; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.dr-metric-footer { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: auto; font-size: 11px; color: var(--db-muted); }
.dr-metric-footer svg { color: var(--dr-accent); flex-shrink: 0; }
.dr-dot-blue { background: var(--dr-blue); }
.fri-refined-diagnostic .fh-position-block > strong { font-size: clamp(24px, 2.1vw, 30px); overflow-wrap: anywhere; }
.fri-refined-diagnostic .fd-priority-card { padding: 14px 18px; gap: 7px; }
.fri-refined-diagnostic .fd-priority-card > strong { font-size: 32px; }
.fri-refined-diagnostic .fd-chart-note { font-size: 12px; }
.fri-refined-diagnostic .fh-evidence-panel { scroll-margin-top: 96px; }
.dr-demo-link { align-self: center; margin-top: 8px; }
@media (max-width: 700px) { .fri-refined-diagnostic .dr-metric { padding: 15px; } .dr-metric-title { font-size: 12px; } }
'@
  'apps/frontend/src/features/diagnostics/financial-health/FinancialHealthPage.tsx' = @'
import DashboardPage from "../../dashboard/DashboardPage";
import type { Language } from "../../dashboard/dashboardData";
import { useFinancialHealthWorkspace } from "./useFinancialHealthWorkspace";
import FinancialHealthHeader from "./components/FinancialHealthHeader";
import FinancialHealthEmptyState from "./components/FinancialHealthEmptyState";
import FinancialHealthSummary from "./components/FinancialHealthSummary";
import FinancialHealthMetrics from "./components/FinancialHealthMetrics";
import FinancialHealthCharts from "./components/FinancialHealthCharts";
import FinancialHealthIndicators from "./components/FinancialHealthIndicators";
import FinancialHealthReadiness from "./components/FinancialHealthReadiness";
import "./financial-health.css";
import "../diagnostic-refinement.css";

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

function FinancialHealthWorkspace({ language }: { language: Language }) {
  const workspace = useFinancialHealthWorkspace(language);
  return (
    <div className="fri-financial-health fri-refined-diagnostic">
      <FinancialHealthHeader workspace={workspace} />
      {workspace.mode === "empty" ? (
        <FinancialHealthEmptyState workspace={workspace} />
      ) : (
        <>
          <FinancialHealthSummary workspace={workspace} />
          <FinancialHealthMetrics workspace={workspace} />
          <FinancialHealthCharts workspace={workspace} />
          <FinancialHealthIndicators workspace={workspace} />
          <FinancialHealthReadiness workspace={workspace} />
        </>
      )}
      
    </div>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthCharts.tsx' = @'
import { BarChart3, FolderOpen } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ComposedChart, Bar } from "recharts";
import { getFacts, calculateIndicator, formatValue } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthCharts({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { currentIndicators, dimension, facts, historicalData, language, mode, t, year } = workspace;

function renderUnavailableChart() {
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

function renderOverviewCharts() {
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
                "Financial performance over time",
                "Évolution de la performance financière"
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
                  <i className="fh-dot dr-dot-blue" />
                  {t("Operating cash flow", "Flux opérationnels")}
                </span>
                <span><i className="fh-dot fh-dot-plum" />{t("Net profit", "Résultat net")}</span>
              </div>

              <div className="fh-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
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
                      fill="var(--dr-blue)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                    <Line type="linear" dataKey="profit" name={t("Net profit", "Résultat net")} stroke="var(--db-plum)" strokeWidth={2.5} connectNulls={false} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            renderUnavailableChart()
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

function renderDimensionChart() {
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
          renderUnavailableChart()
        )}
      </section>
    );
  }

  return (
    <>
{dimension === "overview"
            ? renderOverviewCharts()
            : renderDimensionChart()}
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthEmptyState.tsx' = @'
import { Link } from "react-router-dom";
import { Activity, FileText, Upload } from "lucide-react";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthEmptyState({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { company, t, uploadPath } = workspace;

  return (
    <>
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
        <Link className="fh-link dr-demo-link" to="?preview=full">
            {t("Explore fictional demonstration", "Explorer la démonstration fictive")}
          </Link>
        </section>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthHeader.tsx' = @'
import { FileText, Info } from "lucide-react";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthHeader({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { company, companyName, currency, framework, isDemo, language, selectedDimension, setDetail, setSelectedYear, t, year, years } = workspace;

  return (
    <>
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthIndicators.tsx' = @'
import { ArrowRight, FileText, X } from "lucide-react";
import { fieldLabels, calculateIndicator, formatValue, formatChange } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthIndicators({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { detail, evidenceRef, facts, indicatorValue, language, missingReason, openDetails, previousFacts, setDetail, t, tableIndicators, year } = workspace;

  return (
    <>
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthMetrics.tsx' = @'
import { ArrowLeft } from "lucide-react";
import { dimensions, formatValue } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";
import DiagnosticMetricCard from "../../shared/DiagnosticMetricCard";

export default function FinancialHealthMetrics({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { currentIndicators, dimension, indicatorValue, language, detail, selectedDimension, setDetail, setDimension, t } = workspace;
  const accents = ["teal", "gold", "plum"] as const;
  return (
    <>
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
            {currentIndicators.map((indicator, index) => {
              const value = indicatorValue(indicator);
              const selected = detail?.id === indicator.id;
              return (
                <DiagnosticMetricCard
                  key={indicator.id}
                  label={indicator.label[language]}
                  value={formatValue(value, indicator.unit, language)}
                  action={value === null ? t("Evidence required", "Justificatifs requis") : t("View calculation", "Voir le calcul")}
                  accent={accents[index % accents.length]}
                  selected={selected}
                  onSelect={() => setDetail(selected ? null : indicator)}
                />
              );
            })}
          </div>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthReadiness.tsx' = @'
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, Info, Wallet, TrendingUp } from "lucide-react";
import { indicators, formatValue } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthReadiness({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { availableCount, coverage, documentsPath, facts, language, mode, t, unavailableCount } = workspace;

  return (
    <>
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
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/components/FinancialHealthSummary.tsx' = @'
import { AlertTriangle, CircleCheck, ShieldCheck } from "lucide-react";
import { indicators } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthSummary({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { availableCount, coverage, mode, t, unavailableCount, year } = workspace;

  return (
    <>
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
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/financial-health/useFinancialHealthWorkspace.tsx' = @'
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { sampleCompany, performance } from "../../dashboard/dashboardData";
import type { Language, DashboardMode } from "../../dashboard/dashboardData";
import { useCompanyStore } from "../../companies/companyStore";
import { dimensions, indicators, coreIndicatorIds, fieldLabels, getFacts, calculateIndicator } from "./financialHealthData";
import type { Dimension, Indicator } from "./financialHealthData";

export function useFinancialHealthWorkspace(language: Language) {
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
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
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

  const uploadPath = isDemo
    ? `/documents?preview=${mode}&upload=1`
    : company
    ? `/documents?company=${encodeURIComponent(company.id)}&upload=1`
    : "/documents?upload=1";

  const documentsPath = isDemo ? `/documents?preview=${mode}` : "/documents";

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

  return {
    availableCount,
    company,
    companyName,
    coverage,
    currency,
    currentIndicators,
    detail,
    dimension,
    documentsPath,
    evidenceRef,
    facts,
    framework,
    historicalData,
    indicatorValue,
    isDemo,
    language,
    missingReason,
    mode,
    openDetails,
    previousFacts,
    selectedDimension,
    setDetail,
    setDimension,
    setSelectedYear,
    t,
    tableIndicators,
    unavailableCount,
    uploadPath,
    year,
    years
  };
}

export type FinancialHealthWorkspaceState = ReturnType<typeof useFinancialHealthWorkspace>;
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/FraudDetectionPage.tsx' = @'
import DashboardPage from "../../dashboard/DashboardPage";
import type { Language } from "../../dashboard/dashboardData";
import { useFraudWorkspace } from "./useFraudWorkspace";
import FraudHeader from "./components/FraudHeader";
import FraudEmptyState from "./components/FraudEmptyState";
import FraudSummary from "./components/FraudSummary";
import FraudMetrics from "./components/FraudMetrics";
import FraudCharts from "./components/FraudCharts";
import FraudReview from "./components/FraudReview";
import FraudEvidence from "./components/FraudEvidence";
import "../financial-health/financial-health.css";
import "./fraud-detection.css";
import "../diagnostic-refinement.css";

export default function FraudDetectionPage() {
  return (
    <DashboardPage
      section="fraud-detection"
      renderContent={language => (
        <FraudWorkspace language={language} />
      )}
    />
  );
}

function FraudWorkspace({ language }: { language: Language }) {
  const workspace = useFraudWorkspace(language);
  return (
    <div className="fri-financial-health fri-fraud fri-refined-diagnostic">
      <FraudHeader workspace={workspace} />
      {workspace.mode === "empty" ? (
        <FraudEmptyState workspace={workspace} />
      ) : (
        <>
          <FraudSummary workspace={workspace} />
          <FraudMetrics workspace={workspace} />
          <FraudCharts workspace={workspace} />
          <FraudReview workspace={workspace} />
        </>
      )}
      <FraudEvidence workspace={workspace} />
    </div>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudCharts.tsx' = @'
import { ArrowRight } from "lucide-react";
import { ResponsiveContainer, ScatterChart, Scatter, BarChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { fraudDimensions, fraudSignals, demoTransactions, decemberShare } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudCharts({ workspace }: { workspace: FraudWorkspaceState }) {
  const { activeObservations, changeDimension, dimension, evaluatedSignals, extended, language, months, observations, openObservation, renderUnavailable, revenueData, setTimelineWindow, t, timelineData, timelineWindow, tooltipStyle } = workspace;

  return (
    <>
{(dimension === "overview" ||
            dimension === "transactions") && (

            <div className="fd-chart-grid">

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t(
                      "Transaction anomaly distribution",
                      "Distribution des anomalies"
                    )}
                  </h2>

                  <p>
                    {t(
                      "Fictional disbursement sample · MAD",
                      "Échantillon fictif de paiements · MAD"
                    )}
                  </p>
                </div>

                {extended ? (
                  <>

                    <div className="fd-chart">

                      <ResponsiveContainer width="100%" height="100%">

                        <ScatterChart
                          margin={{
                            top: 10,
                            right: 15,
                            bottom: 10,
                            left: 0,
                          }}
                        >

                          <CartesianGrid
                            stroke="var(--db-border)"
                            strokeDasharray="4 4"
                          />

                          <XAxis
                            type="number"
                            dataKey="day"
                            domain={[1, 365]}
                            ticks={[1, 91, 182, 274, 335]}
                            tickFormatter={day =>
                              months[Math.min(
                                11,
                                Math.floor((day - 1) / 30.5)
                              )]
                            }
                            stroke="var(--db-muted)"
                            fontSize={11}
                          />

                          <YAxis
                            type="number"
                            dataKey="amount"
                            domain={[0, 225000]}
                            tickFormatter={value =>
                              `${Number(value) / 1000}k`
                            }
                            stroke="var(--db-muted)"
                            fontSize={11}
                            width={45}
                          />

                          <Tooltip contentStyle={tooltipStyle} />

                          <Scatter
                            name={t("Other payments", "Autres paiements")}
                            data={demoTransactions.filter(
                              item => item.category === "ordinary"
                            )}
                            fill="var(--dr-blue)"
                            opacity={0.7}
                          />

                          <Scatter
                            name={t("Flagged payment pair", "Paire signalée")}
                            data={demoTransactions.filter(
                              item => item.category === "high"
                            )}
                            fill="var(--fd-critical)"
                          />

                        </ScatterChart>

                      </ResponsiveContainer>

                    </div>

                    <div className="fd-legend">

                      <span>
                        <i className="fd-dot dr-dot-blue" />
                        {t("Other payments", "Autres paiements")}
                      </span>

                      <span>
                        <i className="fd-dot fd-dot-critical" />
                        {t("Flagged pair", "Paire signalée")}
                      </span>

                    </div>

                    <button
                      type="button"
                      className="fh-link"
                      onClick={() => {
                        const item = observations.find(
                          entry => entry.id === "OBS-2025-014"
                        );

                        if (item) openObservation(item);
                      }}
                    >
                      {t("Inspect flagged payments", "Examiner les paiements")}
                      <ArrowRight size={14} />
                    </button>

                  </>
                ) : renderUnavailable(
                  t(
                    "A general ledger and payment records are required.",
                    "Un grand livre et des justificatifs de paiement sont nécessaires."
                  )
                )}

              </section>

              {/* OBSERVATION TIMELINE */}

              <section className="fh-card">

                <div className="fh-card-heading fd-heading-row">

                  <div>
                    <h2>
                      {t("Observation timeline", "Chronologie des observations")}
                    </h2>

                    <p>
                      {t("Monthly investigation activity", "Activité mensuelle")}
                    </p>
                  </div>

                  {extended && (
                    <select
                      className="fd-select"
                      aria-label={t("Timeline period", "Période")}
                      value={timelineWindow}
                      onChange={event =>
                        setTimelineWindow(event.target.value)
                      }
                    >
                      <option value="12">FY 2025</option>
                      <option value="6">H2 2025</option>
                      <option value="3">Q4 2025</option>
                    </select>
                  )}

                </div>

                {extended ? (
                  <>

                    <div className="fd-chart">

                      <ResponsiveContainer width="100%" height="100%">

                        <BarChart data={timelineData}>

                          <CartesianGrid
                            vertical={false}
                            stroke="var(--db-border)"
                          />

                          <XAxis
                            dataKey="month"
                            stroke="var(--db-muted)"
                            fontSize={11}
                          />

                          <YAxis
                            allowDecimals={false}
                            stroke="var(--db-muted)"
                            fontSize={11}
                            width={28}
                          />

                          <Tooltip contentStyle={tooltipStyle} />

                          <Bar
                            dataKey="high"
                            name={t("High", "Haute")}
                            stackId="observations"
                            fill="var(--fd-critical)"
                            maxBarSize={25}
                          />

                          <Bar
                            dataKey="medium"
                            name={t("Medium", "Moyenne")}
                            stackId="observations"
                            fill="var(--db-gold)"
                            maxBarSize={25}
                          />

                          <Bar
                            dataKey="resolved"
                            name={t("Resolved", "Résolues")}
                            stackId="observations"
                            fill="var(--db-teal)"
                            maxBarSize={25}
                          />

                        </BarChart>

                      </ResponsiveContainer>

                    </div>

                    <div className="fd-legend">

                      <span>
                        <i className="fd-dot fd-dot-critical" />
                        {t("High", "Haute")}
                      </span>

                      <span>
                        <i className="fd-dot fd-dot-gold" />
                        {t("Medium", "Moyenne")}
                      </span>

                      <span>
                        <i className="fd-dot fd-dot-teal" />
                        {t("Resolved", "Résolues")}
                      </span>

                    </div>

                  </>
                ) : renderUnavailable(
                  t(
                    "Observation history is not available.",
                    "L'historique des observations est indisponible."
                  )
                )}

              </section>

            </div>
          )}

          {/* DIMENSION COVERAGE & REVENUE CHART */}

          {(dimension === "overview" ||
            dimension === "revenue") && (

            <div className="fd-chart-grid">

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t(
                      "Observations by dimension",
                      "Observations par dimension"
                    )}
                  </h2>

                  <p>
                    {t(
                      "Detection coverage and review leads",
                      "Couverture et observations"
                    )}
                  </p>
                </div>

                <div className="fd-dimension-bars">

                  {fraudDimensions.map(item => {

                    const signals = fraudSignals.filter(
                      signal => signal.dimension === item.id
                    );

                    const checked = signals.filter(
                      signal =>
                        evaluatedSignals.includes(signal.id)
                    ).length;

                    const leads = activeObservations.filter(
                      observation =>
                        observation.dimension === item.id
                    ).length;

                    return (
                      <div
                        key={item.id}
                        className="fd-dimension-row"
                      >

                        <div className="fd-dimension-label">

                          <button
                            type="button"
                            onClick={() => changeDimension(item.id)}
                          >
                            {item.label[language]}
                          </button>

                          <span>{checked} / {signals.length}</span>

                        </div>

                        <div className="fd-dimension-track">
                          <div
                            className={`fd-dimension-fill fd-color-${item.id}`}
                            style={{
                              width: `${checked / signals.length * 100}%`,
                            }}
                          />
                        </div>

                        <small>
                          {checked === 0
                            ? t("Unavailable", "Indisponible")
                            : leads > 0
                              ? t(`${leads} review lead(s)`, `${leads} observation(s)`)
                              : t("No active leads in evaluated sample", "Aucune observation active dans l'échantillon")}
                        </small>

                      </div>
                    );
                  })}

                </div>

              </section>

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t(
                      "Financial consistency",
                      "Cohérence financière"
                    )}
                  </h2>

                  <p>
                    {t("Monthly revenue distribution", "Répartition mensuelle des revenus")}
                    {" · MAD M"}
                  </p>
                </div>

                {extended ? (
                  <>

                    <div className="fd-revenue-kpi">

                      <strong>
                        {decemberShare.toFixed(1)}%
                      </strong>

                      <span>
                        {t(
                          "December share of annual revenue",
                          "Part de décembre dans les revenus annuels"
                        )}
                      </span>

                    </div>

                    <div className="fd-chart">

                      <ResponsiveContainer width="100%" height="100%">

                        <BarChart data={revenueData}>

                          <CartesianGrid
                            vertical={false}
                            stroke="var(--db-border)"
                          />

                          <XAxis
                            dataKey="month"
                            stroke="var(--db-muted)"
                            fontSize={10}
                          />

                          <YAxis
                            stroke="var(--db-muted)"
                            fontSize={11}
                            width={34}
                          />

                          <Tooltip contentStyle={tooltipStyle} />

                          <Bar
                            dataKey="revenue"
                            name={t("Revenue", "Chiffre d'affaires")}
                            radius={[4, 4, 0, 0]}
                            maxBarSize={25}
                          >

                            {revenueData.map((item, index) => (
                              <Cell
                                key={item.month}
                                fill={
                                  index === 11
                                    ? "var(--db-gold)"
                                    : "var(--db-teal)"
                                }
                              />
                            ))}

                          </Bar>

                        </BarChart>

                      </ResponsiveContainer>

                    </div>

                    <p className="fd-chart-note">
                      {t(
                        "Fictional monthly values reconcile to annual revenue of 148.6M MAD. Historical monthly comparison is unavailable.",
                        "Les valeurs mensuelles fictives totalisent 148,6M MAD. La comparaison mensuelle historique est indisponible."
                      )}
                    </p>

                  </>
                ) : renderUnavailable(
                  t(
                    "Monthly revenue records are required.",
                    "Les données mensuelles de chiffre d'affaires sont nécessaires."
                  )
                )}

              </section>

            </div>
          )}
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudEmptyState.tsx' = @'
import { Link } from "react-router-dom";
import { ShieldCheck, Upload } from "lucide-react";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudEmptyState({ workspace }: { workspace: FraudWorkspaceState }) {
  const { t, uploadPath } = workspace;

  return (
    <>
<section className="fh-card fh-empty-state">

          <div className="fh-empty-icon">
            <ShieldCheck size={34} />
          </div>

          <h2>
            {t(
              "No financial observations yet.",
              "Aucune observation financière pour le moment."
            )}
          </h2>

          <p>
            {t(
              "Upload financial statements, accounting journals and bank records to prepare an evidence-based anomaly review.",
              "Importez vos états financiers, journaux comptables et relevés bancaires pour préparer une analyse des anomalies."
            )}
          </p>

          <div className="fd-empty-actions">

            <Link
              to={uploadPath}
              className="db-primary-button"
            >
              <Upload size={17} />
              {t("Upload documents", "Importer des documents")}
            </Link>

            <a
              href="?preview=full&transactions=1"
              className="db-secondary-button"
            >
              {t("Explore fictional demonstration", "Explorer la démonstration")}
            </a>

          </div>

          <p className="fh-empty-note">
            {t(
              "Automatic extraction and investigation will be connected during backend development.",
              "L'extraction et l'analyse automatiques seront connectées lors du développement du backend."
            )}
          </p>

        </section>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudEvidence.tsx' = @'
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Info } from "lucide-react";
import { evidenceCategories } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudEvidence({ workspace }: { workspace: FraudWorkspaceState }) {
  const { documentsPath, evidence, evidenceCount, language, t } = workspace;

  return (
    <>
<section
        className="fh-card"
        id="fd-evidence"
      >

        <div className="fh-card-heading fd-heading-row">

          <div>
            <h2>
              {t(
                "Supporting evidence checklist",
                "Liste des pièces justificatives"
              )}
            </h2>

            <p>
              {evidenceCount} / {evidenceCategories.length}{" "}
              {t("Evidence categories available", "Catégories disponibles")}
            </p>
          </div>

          <Link
            to={documentsPath}
            className="db-secondary-button"
          >
            {t("Manage documents", "Gérer les documents")}
            <ArrowRight size={15} />
          </Link>

        </div>

        <div className="fd-evidence-grid">

          {evidenceCategories.map((category, index) => (

            <div className="fd-evidence-item" key={category.en}>

              <FileText size={19} />

              <div>
                <strong>{category[language]}</strong>

                <span className={`fd-evidence-status fd-evidence-${evidence[index]}`}>

                  {evidence[index] === "available"
                    ? t("Available", "Disponible")
                    : evidence[index] === "pending"
                      ? t("Pending verification", "En attente")
                      : t("Missing", "Manquant")}

                </span>

              </div>

            </div>

          ))}

        </div>

        <div className="fh-coverage-note">

          <Info size={17} />

          <p>
            {t(
              "Anomaly screening requires qualified records and human review. Missing evidence cannot establish the absence of irregular activity.",
              "La détection des anomalies nécessite des données qualifiées et un examen humain. L'absence de données ne prouve pas l'absence d'irrégularités."
            )}
          </p>

        </div>

      </section>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudHeader.tsx' = @'
import { Link } from "react-router-dom";
import { ArrowRight, Info, ShieldCheck, Upload } from "lucide-react";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudHeader({ workspace }: { workspace: FraudWorkspaceState }) {
  const { companyName, extended, isDemo, mode, t, toggleExtended, uploadPath } = workspace;

  return (
    <>
<div className="fh-breadcrumb">
        {t(
          "Workspace / Diagnostics / Fraud & Anomaly Review",
          "Espace de travail / Diagnostics / Fraudes et anomalies"
        )}
      </div>

      <header className="fh-page-header">

        <div>

          <h1>
            {t(
              "Fraud & Anomaly Review",
              "Analyse des fraudes et des anomalies"
            )}
          </h1>

          <p className="fd-subtitle">
            {t(
              "Identify unusual financial activity, investigate inconsistencies and understand the supporting evidence.",
              "Identifiez les activités financières inhabituelles, examinez les incohérences et comprenez les justificatifs."
            )}
          </p>

          <div className="fh-context">

            <strong>{companyName}</strong>

            {isDemo && (
              <>
                <span>FY 2025</span>
                <span>MAD</span>
                <span>CGNC</span>
              </>
            )}

          </div>
        </div>

        <div className="fh-header-actions">

          <a
            href="#fd-evidence"
            className="db-secondary-button"
          >
            <ShieldCheck size={16} />
            {t("Review evidence", "Examiner les preuves")}
          </a>

          <Link
            to={uploadPath}
            className="db-primary-button"
          >
            <Upload size={16} />
            {t("Upload documents", "Importer")}
          </Link>

        </div>
      </header>

      {/* DEMONSTRATION STATE */}

      {isDemo && (
        <div className="fh-demo-banner fd-demo-banner">

          <Info size={17} />

          <span>
            {extended
              ? t(
                  "Extended fictional transaction demonstration",
                  "Démonstration fictive étendue"
                )
              : t(
                  "Fictional financial statements demonstration",
                  "Démonstration fictive des états financiers"
                )}
          </span>

          {mode === "full" && (
            <button
              type="button"
              className="fh-link"
              onClick={toggleExtended}
            >
              {extended
                ? t("Statements only", "États financiers seuls")
                : t("Explore transaction demo", "Explorer la démo des transactions")}

              <ArrowRight size={14} />

            </button>
          )}

        </div>
      )}
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudMetrics.tsx' = @'
import { ArrowRight, ShieldCheck } from "lucide-react";
import { fraudDimensions, fraudSignals } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudMetrics({ workspace }: { workspace: FraudWorkspaceState }) {
  const { activeObservations, balanceDifference, changeDimension, dimension, evaluatedSignals, language, openObservation, t } = workspace;

  return (
    <>
<section className="fh-card fd-dimension-card">

            <div className="fh-card-heading">
              <h2>
                {t("Diagnostic dimensions", "Dimensions diagnostiques")}
              </h2>

              <p>
                {fraudSignals.length}{" "}
                {t("Candidate detection signals", "Signaux de détection")}
              </p>
            </div>

            <nav className="fh-dimensions">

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

              {fraudDimensions.map(item => (
                <button
                  type="button"
                  key={item.id}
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

          </section>

          {/* DIMENSION DETAIL */}

          {dimension !== "overview" && (

            <div className="fh-metrics-grid">

              {fraudSignals
                .filter(item => item.dimension === dimension)
                .map(signal => {

                  const evaluated =
                    evaluatedSignals.includes(signal.id);

                  const leads = activeObservations.filter(
                    item => item.signalId === signal.id
                  );

                  return (
                    <article
                      key={signal.id}
                      className="fh-card fh-metric-card"
                    >

                      <div className="fh-metric-top">
                        <span>{signal.id}</span>
                        <ShieldCheck size={17} />
                      </div>

                      <h3>{signal.label[language]}</h3>

                      <strong className="fh-metric-value">
                        {!evaluated
                          ? "—"
                          : leads.length > 0
                            ? leads.length
                            : t("Evaluated", "Évalué")}
                      </strong>

                      {!evaluated ? (
                        <span className="fh-status fh-status-warning">
                          {t("Unavailable", "Indisponible")}
                        </span>
                      ) : signal.id === "FD-F01" ? (
                        <p>
                          {Math.abs(balanceDifference) < 0.000001
                            ? t(
                                "The fictional balance sheet balances.",
                                "Le bilan fictif est équilibré."
                              )
                            : t(
                                "Accounting identity difference requires review.",
                                "L'écart comptable nécessite un examen."
                              )}
                        </p>
                      ) : (
                        <p>
                          {t(
                            "Fictional demonstration result.",
                            "Résultat de démonstration fictif."
                          )}
                        </p>
                      )}

                      {leads.map(item => (
                        <button
                          type="button"
                          className="fh-link"
                          key={item.id}
                          onClick={() => openObservation(item)}
                        >
                          {t("Inspect observation", "Examiner l'observation")}
                          <ArrowRight size={14} />
                        </button>
                      ))}

                    </article>
                  );
                })}

            </div>
          )}
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudReview.tsx' = @'
import { ArrowRight, CircleCheck, Search, ShieldCheck, X } from "lucide-react";
import { fraudDimensions, priorityLabels, statusLabels } from "../fraudDetectionData";
import type { ReviewStatus } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudReview({ workspace }: { workspace: FraudWorkspaceState }) {
  const { detailRef, extended, filteredObservations, language, money, notice, openObservation, priority, renderUnavailable, reviewNotes, reviewStatus, saveReview, search, selectedObservation, setPriority, setReviewNotes, setReviewStatus, setSearch, setSelectedId, setStatus, status, t } = workspace;

  return (
    <>
<section
            className="fh-card"
            id="fd-queue"
          >

            <div className="fh-card-heading">

              <h2>
                {t(
                  "Investigation queue",
                  "File d'investigation"
                )}
              </h2>

              <p>
                {t(
                  "Financial observations and data-quality issues are distinguished.",
                  "Les anomalies financières sont distinguées des problèmes de qualité des données."
                )}
              </p>

            </div>

            {extended ? (
              <>

                <div className="fd-filter-bar">

                  <div className="fd-search">

                    <Search size={17} />

                    <input
                      value={search}
                      aria-label={t("Search observations", "Rechercher")}
                      placeholder={t("Search observations...", "Rechercher...")}
                      onChange={event =>
                        setSearch(event.target.value)
                      }
                    />

                  </div>

                  <select
                    className="fd-select"
                    aria-label={t("Review priority", "Priorité")}
                    value={priority}
                    onChange={event =>
                      setPriority(event.target.value)
                    }
                  >
                    <option value="all">
                      {t("All priorities", "Toutes les priorités")}
                    </option>
                    <option value="high">
                      {priorityLabels.high[language]}
                    </option>
                    <option value="medium">
                      {priorityLabels.medium[language]}
                    </option>
                    <option value="quality">
                      {priorityLabels.quality[language]}
                    </option>
                  </select>

                  <select
                    className="fd-select"
                    aria-label={t("Review status", "Statut")}
                    value={status}
                    onChange={event =>
                      setStatus(event.target.value)
                    }
                  >
                    <option value="all">
                      {t("All statuses", "Tous les statuts")}
                    </option>
                    <option value="open">
                      {statusLabels.open[language]}
                    </option>
                    <option value="review">
                      {statusLabels.review[language]}
                    </option>
                    <option value="resolved">
                      {statusLabels.resolved[language]}
                    </option>
                  </select>

                </div>

                <div className="fh-table-wrapper">

                  <table className="fh-table fd-table">

                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>{t("Observation", "Observation")}</th>
                        <th>{t("Amount", "Montant")}</th>
                        <th>{t("Priority", "Priorité")}</th>
                        <th>{t("Status", "Statut")}</th>
                        <th>{t("Evidence", "Justificatifs")}</th>
                      </tr>
                    </thead>

                    <tbody>

                      {filteredObservations.map(item => (
                        <tr key={item.id}>

                          <td className="fd-table-id">
                            {item.id}
                          </td>

                          <td>
                            <strong>{item.title[language]}</strong>

                            <small>
                              {fraudDimensions.find(
                                dimension =>
                                  dimension.id === item.dimension
                              )?.label[language]}
                              {" · "}
                              {item.date}
                            </small>
                          </td>

                          <td className="fd-table-amount">
                            {money(item.amount)}
                          </td>

                          <td>
                            <span className={`fd-badge fd-${item.priority}`}>
                              {priorityLabels[item.priority][language]}
                            </span>
                          </td>

                          <td>
                            <span className={`fd-badge fd-status-${item.status}`}>
                              {statusLabels[item.status][language]}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="fh-link"
                              onClick={() => openObservation(item)}
                            >
                              {t("View details", "Détails")}
                              <ArrowRight size={13} />
                            </button>
                          </td>

                        </tr>
                      ))}

                      {filteredObservations.length === 0 && (
                        <tr>
                          <td colSpan={6}>
                            {t(
                              "No observations match the selected filters.",
                              "Aucune observation ne correspond aux filtres."
                            )}
                          </td>
                        </tr>
                      )}

                    </tbody>

                  </table>

                </div>

              </>
            ) : renderUnavailable(
              t(
                "Transaction-level findings have not been established.",
                "Aucune analyse des transactions n'a été établie."
              )
            )}

          </section>

          {/* OBSERVATION DETAIL */}

          {selectedObservation && (

            <section
              ref={detailRef}
              tabIndex={-1}
              className="fh-card fd-detail-panel"
            >

              <div className="fh-heading-row">

                <div>

                  <span className={`fd-badge fd-${selectedObservation.priority}`}>
                    {selectedObservation.id}
                    {" · "}
                    {priorityLabels[selectedObservation.priority][language]}
                  </span>

                  <h2 className="fd-detail-title">
                    {selectedObservation.title[language]}
                  </h2>

                </div>

                <button
                  type="button"
                  className="fh-icon-button"
                  aria-label={t("Close observation", "Fermer")}
                  onClick={() => setSelectedId(null)}
                >
                  <X size={18} />
                </button>

              </div>

              <div className="fd-detail-amount">

                <span>
                  {t("Amount under review", "Montant examiné")}
                </span>

                <strong>
                  {money(selectedObservation.amount)}
                </strong>

                <span>
                  {t(
                    "Not a confirmed financial loss",
                    "Il ne s'agit pas d'une perte confirmée"
                  )}
                </span>

              </div>

              <div className="fd-detail-grid">

                {[
                  {
                    title: t("Why it was flagged", "Motif du signalement"),
                    content: selectedObservation.explanation[language],
                  },
                  {
                    title: t("Detection method", "Méthode de détection"),
                    content: selectedObservation.method[language],
                  },
                  {
                    title: t("Supporting evidence", "Pièces justificatives"),
                    content: selectedObservation.evidence[language],
                  },
                  {
                    title: t("Possible legitimate explanations", "Explications légitimes possibles"),
                    content: selectedObservation.alternative[language],
                  },
                ].map(item => (
                  <article key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.content}</p>
                  </article>
                ))}

              </div>

              {selectedObservation.id === "OBS-2025-014" && (

                <div className="fd-payment-pair">

                  {[
                    {
                      id: "JRN-1182",
                      date: "2025-11-16",
                    },
                    {
                      id: "JRN-1197",
                      date: "2025-11-18",
                    },
                  ].map(item => (
                    <div key={item.id}>

                      <span>{item.id}</span>

                      <strong>{money(184500)}</strong>

                      <small>
                        {item.date} · INV-AM-4419
                      </small>

                    </div>
                  ))}

                </div>

              )}

              <div className="fd-recommendation">

                <ShieldCheck size={21} />

                <div>
                  <strong>
                    {t(
                      "Recommended verification",
                      "Vérification recommandée"
                    )}
                  </strong>

                  <p>
                    {selectedObservation.recommendation[language]}
                  </p>
                </div>

              </div>

              <div className="fd-review-form">

                <h3>
                  {t(
                    "Reviewer notes and resolution",
                    "Notes et résolution"
                  )}
                </h3>

                <textarea
                  value={reviewNotes}
                  aria-label={t("Reviewer notes", "Notes")}
                  placeholder={t(
                    "Document your review and supporting explanation...",
                    "Documentez votre examen et vos explications..."
                  )}
                  onChange={event =>
                    setReviewNotes(event.target.value)
                  }
                />

                <div className="fd-review-actions">

                  <select
                    className="fd-select"
                    aria-label={t("Review status", "Statut")}
                    value={reviewStatus}
                    onChange={event =>
                      setReviewStatus(
                        event.target.value as ReviewStatus
                      )
                    }
                  >
                    <option value="open">
                      {statusLabels.open[language]}
                    </option>
                    <option value="review">
                      {statusLabels.review[language]}
                    </option>
                    <option value="resolved">
                      {statusLabels.resolved[language]}
                    </option>
                  </select>

                  <button
                    type="button"
                    className="db-primary-button"
                    onClick={saveReview}
                  >
                    <CircleCheck size={16} />
                    {t("Save review note", "Enregistrer")}
                  </button>

                </div>

                {notice && (
                  <p role="status" className="fd-notice">
                    {notice}
                  </p>
                )}

              </div>

            </section>

          )}
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/components/FraudSummary.tsx' = @'
import { AlertTriangle, ArrowRight, CircleCheck, Clock, Info } from "lucide-react";
import { fraudSignals } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudSummary({ workspace }: { workspace: FraudWorkspaceState }) {
  const { activeObservations, coverage, evaluatedCount, extended, highCount, mediumCount, openCount, resolvedCount, reviewCount, setDimension, setPriority, setStatus, t, unavailableCount } = workspace;

  return (
    <>
<section className="fh-executive">

            <div className="fd-executive-main">

              <div className="fh-executive-copy">

                <div className="fh-eyebrow">
                  {t(
                    "Executive anomaly assessment",
                    "Évaluation exécutive des anomalies"
                  )}{" · FY 2025"}
                </div>

                <h2>
                  {extended
                    ? activeObservations.length > 0
                      ? t(
                          `${activeObservations.length} observations require further examination.`,
                          `${activeObservations.length} observations nécessitent un examen approfondi.`
                        )
                      : t(
                          "The fictional review queue has been resolved.",
                          "La file d'examen fictive a été résolue."
                        )
                    : t(
                        "Financial integrity review requires additional evidence.",
                        "L'examen de l'intégrité financière nécessite des justificatifs supplémentaires."
                      )}
                </h2>

                <p>
                  {extended
                    ? t(
                        "Unusual financial activity is illustrated in the fictional demonstration. Review supporting records before drawing conclusions.",
                        "Des activités financières inhabituelles sont illustrées dans la démonstration fictive. Examinez les justificatifs avant toute conclusion."
                      )
                    : t(
                        "Transaction, supplier and banking checks remain unavailable without the required records.",
                        "Les contrôles des transactions, fournisseurs et banques nécessitent des données supplémentaires."
                      )}
                </p>

              </div>

            </div>

            <div className="fd-executive-stats">

              {[
                {
                  label: t("Active review leads", "Observations actives"),
                  value: extended ? activeObservations.length : "—",
                },
                {
                  label: t("Open observations", "Observations ouvertes"),
                  value: extended ? openCount : "—",
                },
                {
                  label: t("Under review", "En cours"),
                  value: extended ? reviewCount : "—",
                },
                {
                  label: t("Detection coverage", "Couverture"),
                  value: `${evaluatedCount} / ${fraudSignals.length}`,
                },
              ].map(item => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}

            </div>

            <div className="fd-method-note">

              <Info size={17} />

              <p>
                {t(
                  `An anomaly does not establish fraud. Coverage (${coverage.toFixed(1)}%) represents evaluated demonstration signals, not fraud probability.`,
                  `Une anomalie ne constitue pas une preuve de fraude. La couverture (${coverage.toFixed(1)} %) représente les signaux évalués, et non une probabilité de fraude.`
                )}
              </p>

              <a href="#fd-queue">
                {t("Investigation queue", "File d'investigation")}
                <ArrowRight size={14} />
              </a>

            </div>

          </section>

          {/* COLORED PRIORITY CARDS */}

          <div className="fd-priority-grid">

            <article className="fd-priority-card fd-high-card">

              <div className="fd-priority-heading">
                <AlertTriangle size={20} />

                <span>
                  {t("High-priority observations", "Priorité haute")}
                </span>
              </div>

              <strong>{extended ? highCount : "—"}</strong>

              <p>
                {t(
                  "Observations requiring prioritized review.",
                  "Observations nécessitant un examen prioritaire."
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setDimension("overview");
                  setPriority("high");
                  setStatus("all");

                  document.getElementById("fd-queue")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t("View observations", "Voir les observations")}
                <ArrowRight size={14} />
              </button>

            </article>

            <article className="fd-priority-card fd-medium-card">

              <div className="fd-priority-heading">
                <Clock size={20} />

                <span>
                  {t("Medium-priority observations", "Priorité moyenne")}
                </span>
              </div>

              <strong>{extended ? mediumCount : "—"}</strong>

              <p>
                {t(
                  "Patterns requiring additional context.",
                  "Observations nécessitant un contexte supplémentaire."
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setDimension("overview");
                  setPriority("medium");
                  setStatus("all");

                  document.getElementById("fd-queue")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t("View observations", "Voir les observations")}
                <ArrowRight size={14} />
              </button>

            </article>

            <article className="fd-priority-card fd-resolved-card">

              <div className="fd-priority-heading">
                <CircleCheck size={20} />

                <span>
                  {t("Resolved observations", "Observations résolues")}
                </span>
              </div>

              <strong>{extended ? resolvedCount : "—"}</strong>

              <p>
                {t(
                  "Observations with a documented resolution.",
                  "Observations avec résolution documentée."
                )}
              </p>

              <button
                type="button"
                onClick={() => {
                  setDimension("overview");
                  setPriority("all");
                  setStatus("resolved");

                  document.getElementById("fd-queue")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t("View resolutions", "Voir les résolutions")}
                <ArrowRight size={14} />
              </button>

            </article>

          </div>

          <div className="fd-coverage-strip">

            <span>
              <b>{evaluatedCount}</b>{" "}
              {t("Evaluated signals", "Signaux évalués")}
            </span>

            <span>
              <b>{unavailableCount}</b>{" "}
              {t("Unavailable signals", "Signaux indisponibles")}
            </span>

            <span>
              <b>{extended ? activeObservations.length : "—"}</b>{" "}
              {t("Pending human reviews", "Examens humains")}
            </span>

          </div>
    </>
  );
}
'@
  'apps/frontend/src/features/diagnostics/fraud-detection/useFraudWorkspace.tsx' = @'
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";
import { sampleCompany, sampleFinancials } from "../../dashboard/dashboardData";
import type { Language, DashboardMode } from "../../dashboard/dashboardData";
import { useCompanyStore } from "../../companies/companyStore";
import { fraudSignals, demoObservations, demoMonthlyRevenue, getEvidence, getEvaluatedSignals, formatMAD } from "./fraudDetectionData";
import type { FraudDimension, Observation, ReviewStatus } from "./fraudDetectionData";

export function useFraudWorkspace(language: Language) {
  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const [params, setParams] = useSearchParams();

  const preview = params.get("preview");

  const mode: DashboardMode =
    preview === "full" || preview === "partial"
      ? preview
      : "empty";

  const extended =
    mode === "full" &&
    params.get("transactions") === "1";

  const isDemo = mode !== "empty";

  const { companies, selectedCompanyId } =
    useCompanyStore();

  const company =
    companies.find(
      item =>
        item.id === selectedCompanyId &&
        item.status === "active"
    ) ||
    companies.find(item => item.status === "active");

  const companyName = isDemo
    ? sampleCompany.name
    : company?.legalName ||
      t("Your company", "Votre entreprise");

  const [dimension, setDimension] =
    useState<FraudDimension | "overview">("overview");

  const [observations, setObservations] =
    useState<Observation[]>(demoObservations);

  const [search, setSearch] = useState("");

  const [priority, setPriority] = useState("all");

  const [status, setStatus] = useState("all");

  const [timelineWindow, setTimelineWindow] = useState("12");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [reviewNotes, setReviewNotes] = useState("");

  const [reviewStatus, setReviewStatus] =
    useState<ReviewStatus>("open");

  const [notice, setNotice] = useState("");

  const detailRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (selectedId) {
      detailRef.current?.focus();

      detailRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [selectedId]);

  const visibleObservations = extended
    ? observations
    : [];

  const activeObservations =
    visibleObservations.filter(
      item =>
        item.priority !== "quality" &&
        item.status !== "resolved"
    );

  const highCount = activeObservations.filter(
    item => item.priority === "high"
  ).length;

  const mediumCount = activeObservations.filter(
    item => item.priority === "medium"
  ).length;

  const openCount = activeObservations.filter(
    item => item.status === "open"
  ).length;

  const reviewCount = activeObservations.filter(
    item => item.status === "review"
  ).length;

  const resolvedCount = visibleObservations.filter(
    item => item.status === "resolved"
  ).length;

  const evaluatedSignals =
    getEvaluatedSignals(mode, extended);

  const evaluatedCount = evaluatedSignals.length;

  const unavailableCount =
    fraudSignals.length - evaluatedCount;

  const coverage =
    evaluatedCount / fraudSignals.length * 100;

  const evidence = getEvidence(mode, extended);

  const evidenceCount = evidence.filter(
    item => item === "available"
  ).length;

  const selectedObservation =
    visibleObservations.find(
      item => item.id === selectedId
    );

  const uploadPath = isDemo
    ? `/documents?preview=${mode}&upload=1`
    : company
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

  const money = (value: number) =>
    formatMAD(value, language);

  const months = Array.from(
    { length: 12 },
    (_, index) =>
      new Intl.DateTimeFormat(
        language === "fr" ? "fr-FR" : "en-GB",
        {
          month: "short",
          timeZone: "UTC",
        }
      ).format(new Date(Date.UTC(2025, index, 1)))
  );

  const timelineData = months.map((month, index) => {
    const items = visibleObservations.filter(
      item => Number(item.date.slice(5, 7)) === index + 1
    );

    return {
      month,
      high: items.filter(
        item =>
          item.priority === "high" &&
          item.status !== "resolved"
      ).length,

      medium: items.filter(
        item =>
          item.priority === "medium" &&
          item.status !== "resolved"
      ).length,

      resolved: items.filter(
        item => item.status === "resolved"
      ).length,
    };
  }).slice(-Number(timelineWindow));

  const revenueData = months.map(
    (month, index) => ({
      month,
      revenue: demoMonthlyRevenue[index],
    })
  );

  const filteredObservations =
    visibleObservations.filter(item => {
      const matchingDimension =
        dimension === "overview" ||
        item.dimension === dimension;

      const matchingSearch =
        `${item.id} ${item.title[language]}`
          .toLowerCase()
          .includes(search.trim().toLowerCase());

      return (
        matchingDimension &&
        matchingSearch &&
        (priority === "all" || item.priority === priority) &&
        (status === "all" || item.status === status)
      );
    });

  const balanceDifference =
    sampleFinancials.assets -
    sampleFinancials.equity -
    sampleFinancials.liabilities;

  function toggleExtended() {
    const next = new URLSearchParams(params);

    if (extended) {
      next.delete("transactions");
    } else {
      next.set("transactions", "1");
    }

    setSelectedId(null);
    setNotice("");
    setParams(next);
  }

  function openObservation(item: Observation) {
    setSelectedId(item.id);
    setReviewNotes(item.notes);
    setReviewStatus(item.status);
    setNotice("");
  }

  function saveReview() {
    if (!selectedObservation) return;

    if (
      reviewStatus === "resolved" &&
      !reviewNotes.trim()
    ) {
      setNotice(
        t(
          "A resolution reason is required.",
          "Un motif de résolution est obligatoire."
        )
      );

      return;
    }

    setObservations(previous =>
      previous.map(item =>
        item.id === selectedObservation.id
          ? {
              ...item,
              status: reviewStatus,
              notes: reviewNotes.trim(),
            }
          : item
      )
    );

    setNotice(
      t(
        "Demo review updated. Changes are temporary.",
        "Examen fictif mis à jour. Les modifications sont temporaires."
      )
    );
  }

  function changeDimension(
    value: FraudDimension | "overview"
  ) {
    setDimension(value);
    setSelectedId(null);
    setSearch("");
    setPriority("all");
    setStatus("all");
  }

  function renderUnavailable(message: string) {
    return (
      <div className="fd-unavailable">
        <FileText size={29} />

        <strong>
          {t("Insufficient evidence", "Données insuffisantes")}
        </strong>

        <p>{message}</p>

        <Link to={documentsPath} className="fh-link">
          {t("Review documents", "Consulter les documents")}
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return {
    activeObservations,
    balanceDifference,
    changeDimension,
    companyName,
    coverage,
    detailRef,
    dimension,
    documentsPath,
    evaluatedCount,
    evaluatedSignals,
    evidence,
    evidenceCount,
    extended,
    filteredObservations,
    highCount,
    isDemo,
    language,
    mediumCount,
    mode,
    money,
    months,
    notice,
    observations,
    openCount,
    openObservation,
    priority,
    renderUnavailable,
    resolvedCount,
    revenueData,
    reviewCount,
    reviewNotes,
    reviewStatus,
    saveReview,
    search,
    selectedObservation,
    setDimension,
    setPriority,
    setReviewNotes,
    setReviewStatus,
    setSearch,
    setSelectedId,
    setStatus,
    setTimelineWindow,
    status,
    t,
    timelineData,
    timelineWindow,
    toggleExtended,
    tooltipStyle,
    unavailableCount,
    uploadPath
  };
}

export type FraudWorkspaceState = ReturnType<typeof useFraudWorkspace>;
'@
  'apps/frontend/src/features/diagnostics/shared/DiagnosticMetricCard.tsx' = @'
import { ChevronDown, Info } from "lucide-react";

type Props = {
  label: string;
  value: string;
  action: string;
  accent: "teal" | "gold" | "plum";
  selected: boolean;
  onSelect: () => void;
};

export default function DiagnosticMetricCard({
  label, value, action, accent, selected, onSelect,
}: Props) {
  return (
    <button
      type="button"
      className={`fh-card dr-metric dr-accent-${accent}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="dr-metric-title">
        <i aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown className={selected ? "dr-rotated" : ""} size={16} />
      </span>
      <strong className="dr-metric-value">{value}</strong>
      <span className="dr-metric-footer">
        {action}
        <Info size={15} aria-hidden="true" />
      </span>
    </button>
  );
}
'@
}
$expected = @{
  'apps/frontend/src/features/diagnostics/financial-health/FinancialHealthPage.tsx' = 'a9b860779c912f575b461ae22a42eb945840fb7da628174c558b394fde1147a9'
  'apps/frontend/src/features/diagnostics/credit-risk/CreditRiskPage.tsx' = '8ed4981c3c7583f7ce8a4ad145033b2d8e930dd6734cc38cc87708d28b287798'
  'apps/frontend/src/features/diagnostics/fraud-detection/FraudDetectionPage.tsx' = '640ed6781cda31a06655243698b4a7c1ebca648575fc8b958021f1d036618328'
}
$utf8 = New-Object System.Text.UTF8Encoding($false)
function Get-NormalizedHash([string]$Path) {
  $value = [System.IO.File]::ReadAllText($Path).TrimStart([char]0xFEFF).Replace("`r`n", "`n").Replace("`r", "`n").TrimEnd([char]10)
  $sha = [System.Security.Cryptography.SHA256]::Create()
  try { return ([BitConverter]::ToString($sha.ComputeHash($utf8.GetBytes($value)))).Replace('-', '').ToLowerInvariant() } finally { $sha.Dispose() }
}
$modified = @()
foreach ($relative in $expected.Keys) {
  $target = Join-Path $ProjectRoot $relative
  if (!(Test-Path -LiteralPath $target -PathType Leaf)) { throw "Missing expected page: $relative" }
  $current = Get-NormalizedHash $target
  if ($current -ne $expected[$relative]) { $modified += $relative }
}
Write-Host "Planned changes: $($files.Count) source files."
$files.Keys | ForEach-Object { Write-Host $_ }
if ($modified.Count -gt 0) {
  Write-Warning ('Local page differs from the inspected GitHub version: ' + ($modified -join ', '))
}
if (!$Apply) { Write-Host 'Preview only. No files changed. Re-run with -Apply to install.'; return }
if ($modified.Count -gt 0 -and !$AllowModifiedPages) {
  throw 'Review the local differences first. Only use -Apply -AllowModifiedPages if you want to intentionally replace the changed pages; existing files will be backed up.'
}
$backup = Join-Path (Split-Path $ProjectRoot -Parent) ('FRI-refactor-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
New-Item -ItemType Directory -Path $backup | Out-Null
foreach ($relative in $files.Keys) {
  $target = Join-Path $ProjectRoot $relative
  if (Test-Path -LiteralPath $target -PathType Leaf) {
    $copy = Join-Path $backup $relative
    New-Item -ItemType Directory -Force -Path (Split-Path $copy -Parent) | Out-Null
    Copy-Item -LiteralPath $target -Destination $copy
  }
}
foreach ($relative in $files.Keys) {
  $target = Join-Path $ProjectRoot $relative
  New-Item -ItemType Directory -Force -Path (Split-Path $target -Parent) | Out-Null
  [System.IO.File]::WriteAllText($target, $files[$relative] + "`n", $utf8)
}
Write-Host "Installed $($files.Count) files. Existing files backed up to $backup"
Write-Host 'Next: cd apps/frontend; npm run build; npm run dev'
