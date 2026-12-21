
import { useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Info,
  Upload,
} from "lucide-react";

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
  cashDimensions,
  getCashFacts,
} from "./cashFlowData";

import type {
  CashDimension,
} from "./cashFlowData";

import CashFlowSummary from "./components/CashFlowSummary";
import CashFlowIndicators from "./components/CashFlowIndicators";
import CashFlowStatement from "./components/CashFlowStatement";
import CashFlowWaterfall from "./components/CashFlowWaterfall";
import CashFlowTrend from "./components/CashFlowTrend";
import CashFlowForecast from "./components/CashFlowForecast";

import "../financial-health/financial-health.css";
import "./cash-flow.css";

export default function CashFlowPage() {

  return (
    <DashboardPage
      section="cash-flow"
      renderContent={language => (
        <CashFlowWorkspace language={language} />
      )}
    />
  );
}

function CashFlowWorkspace({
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

  const [year, setYear] = useState("2025");

  const [dimension, setDimension] =
    useState<CashDimension>("overview");

  const extended =
    mode === "full" &&
    year === "2025" &&
    params.get("schedule") === "1";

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

  const facts = getCashFacts(
    year,
    mode,
    extended
  );

  const previousFacts = getCashFacts(
    String(Number(year) - 1),
    mode
  );

  const documentsPath = isDemo
    ? `/documents?preview=${mode}`
    : "/documents";

  const uploadPath = company && !isDemo
    ? `/documents?company=${encodeURIComponent(company.id)}&upload=1`
    : `${documentsPath}${isDemo ? "&" : "?"}upload=1`;

  function toggleExtended() {

    const next = new URLSearchParams(params);

    if (extended) {
      next.delete("schedule");
    } else {
      next.set("schedule", "1");
    }

    setParams(next);
  }

  return (
    <div className="fri-financial-health fri-cash-flow">

      <div className="fh-breadcrumb">
        {t("Diagnostics", "Diagnostics")}
        {" / "}
        {t("Cash Flow Intelligence", "Analyse des flux")}
      </div>

      <header className="fh-page-header cf-page-header">

        <div>

          <h1>
            {t(
              "Cash Flow Intelligence",
              "Analyse des flux de trésorerie"
            )}
          </h1>

          <p>
            {t(
              "Understand cash generation, liquidity and financial movements.",
              "Comprenez la génération de trésorerie, la liquidité et les mouvements financiers."
            )}
          </p>

          <div className="fh-context">

            <strong>{companyName}</strong>

            {isDemo && (
              <>
                <span>FY {year}</span>
                <span>MAD</span>
                <span>{sampleCompany.framework}</span>
                <span>{sampleCompany.scope[language]}</span>
              </>
            )}

          </div>

        </div>

        <div className="fh-header-actions">

          {isDemo && (
            <select
              aria-label={t("Reporting period", "Période comptable")}
              value={year}
              onChange={event => setYear(event.target.value)}
            >
              {(mode === "full"
                ? ["2025", "2024", "2023", "2022", "2021"]
                : ["2025"]
              ).map(period => (
                <option value={period} key={period}>
                  FY {period}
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

      {isDemo && (
        <div className="fh-demo-banner cf-demo-banner">

          <Info size={17} />

          <span>
            {t(
              "Fictional demonstration data — not a real company assessment.",
              "Données fictives — aucune évaluation réelle de l'entreprise."
            )}
          </span>

          {mode === "full" && year === "2025" && (

            <button
              type="button"
              className="cf-text-button"
              onClick={toggleExtended}
            >
              {extended
                ? t("Hide detailed demo", "Masquer la démo détaillée")
                : t("Load detailed demo", "Charger la démo détaillée")}
            </button>

          )}

        </div>
      )}

      <CashFlowSummary
        language={language}
        facts={facts}
        year={year}
        documentsPath={documentsPath}
        onReview={() => setDimension("statement")}
      />

      <nav
        className="fh-dimensions"
        aria-label={t("Cash flow sections", "Sections d'analyse")}
      >

        {cashDimensions.map(item => (

          <button
            type="button"
            key={item.id}
            aria-pressed={dimension === item.id}
            className={
              dimension === item.id
                ? "fh-dimension-active"
                : ""
            }
            onClick={() => setDimension(item.id)}
          >
            {item.label[language]}
          </button>

        ))}

      </nav>

      {dimension === "overview" && (

        <>

          <CashFlowIndicators
            facts={facts}
            language={language}
          />

          <div className="cf-two-columns">

            <CashFlowWaterfall
              facts={facts}
              language={language}
            />

            <CashFlowTrend
              facts={facts}
              mode={mode}
              language={language}
              year={year}
            />

          </div>

          <CashFlowStatement
            facts={facts}
            previousFacts={previousFacts}
            language={language}
            year={year}
          />

        </>

      )}

      {dimension === "statement" && (

        <>

          <CashFlowWaterfall
            facts={facts}
            language={language}
          />

          <CashFlowStatement
            facts={facts}
            previousFacts={previousFacts}
            language={language}
            year={year}
          />

        </>

      )}

      {dimension === "working-capital" && (

        <>

          <CashFlowIndicators
            facts={facts}
            language={language}
            workingCapital
          />

          <CashFlowTrend
            facts={facts}
            language={language}
            mode={mode}
            year={year}
            workingCapital
          />

        </>

      )}

      {dimension === "forecast" && (

        <CashFlowForecast
          facts={facts}
          language={language}
          enabled={extended}
        />

      )}

    </div>
  );
}
