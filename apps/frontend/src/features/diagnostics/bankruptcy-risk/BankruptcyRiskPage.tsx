import { useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  Info,
  Upload,
  FileSearch,
} from "lucide-react";

import DashboardPage from "../../dashboard/DashboardPage";

import {
  sampleCompany,
} from "../../dashboard/dashboardData";

import {
  useCompanyStore,
} from "../../companies/companyStore";

import {
  getBankruptcyFacts,
} from "./bankruptcy-risk.data";

import {
  translate,
} from "./bankruptcy-risk.i18n";

import type {
  Language,
  DashboardMode,
} from "./bankruptcy-risk.types";

import BankruptcySummary from "./components/BankruptcySummary";
import BankruptcyMetrics from "./components/BankruptcyMetrics";
import BankruptcyCharts from "./components/BankruptcyCharts";
import ModelEligibility from "./components/ModelEligibility";
import EarlyWarningSignals from "./components/EarlyWarningSignals";
import BankruptcyIndicators from "./components/BankruptcyIndicators";
import EvidenceReadiness from "./components/EvidenceReadiness";

import "./bankruptcy-risk.css";

type BankruptcySection =
  | "overview"
  | "indicators"
  | "models"
  | "warnings"
  | "evidence";

export default function BankruptcyRiskPage() {

  return (
    <DashboardPage
      section="bankruptcy-risk"
      renderContent={language => (
        <BankruptcyWorkspace language={language} />
      )}
    />
  );

}

function BankruptcyWorkspace({
  language,
}: {
  language: Language;
}) {

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const [params] = useSearchParams();

  const [section, setSection] =
    useState<BankruptcySection>("overview");

  const preview = params.get("preview");

  const mode: DashboardMode =
    preview === "full" || preview === "partial"
      ? preview
      : "empty";

  const isDemo = mode !== "empty";

  const facts = getBankruptcyFacts(mode);

  const {
    companies,
    selectedCompanyId,
  } = useCompanyStore();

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

  const documentsPath = isDemo
    ? `/documents?preview=${mode}`
    : company
      ? `/documents?company=${encodeURIComponent(company.id)}`
      : "/documents";

  const uploadPath =
    `${documentsPath}${documentsPath.includes("?") ? "&" : "?"}upload=1`;

  const sections: {
    id: BankruptcySection;
    label: string;
  }[] = [

    {
      id: "overview",
      label: t("Overview", "Vue d'ensemble"),
    },

    {
      id: "indicators",
      label: t(
        "Financial indicators",
        "Indicateurs financiers"
      ),
    },

    {
      id: "models",
      label: t(
        "Model eligibility",
        "Admissibilité des modèles"
      ),
    },

    {
      id: "warnings",
      label: t(
        "Warning signals",
        "Signaux d'alerte"
      ),
    },

    {
      id: "evidence",
      label: t(
        "Evidence & readiness",
        "Justificatifs et disponibilité"
      ),
    },

  ];

  function navigateSection(
    next: BankruptcySection
  ) {

    setSection(next);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    document
      .getElementById("br-navigation")
      ?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
      });

  }

  return (
    <div className="fri-bankruptcy">

      <div className="br-breadcrumb">

        {t("Diagnostics", "Diagnostics")}

        {" / "}

        {t("Bankruptcy Risk", "Risque de faillite")}

      </div>

      <header className="br-page-header">

        <div>

          <h1>
            {t(
              "Bankruptcy Risk",
              "Risque de faillite"
            )}
          </h1>

          <p>
            {t(
              "Financial resilience and distress assessment.",
              "Évaluation de la résilience et des difficultés financières."
            )}
          </p>

          <div className="br-context">

            <strong>{companyName}</strong>

            {isDemo && (

              <>
                <span>FY 2025</span>
                <span>MAD</span>
                <span>CGNC</span>

                <span>
                  {sampleCompany.scope[language]}
                </span>
              </>

            )}

          </div>

        </div>

        <Link
          to={uploadPath}
          className="br-primary"
        >

          <Upload size={16} />

          {t(
            "Upload documents",
            "Importer des documents"
          )}

        </Link>

      </header>

      {isDemo && (

        <div className="br-demo-banner">

          <Info size={17} />

          {t(
            "Fictional demonstration data — not a real company assessment.",
            "Données fictives — aucune évaluation réelle de l'entreprise."
          )}

        </div>

      )}

      <BankruptcySummary
        language={language}
        facts={facts}
        onReviewEvidence={() =>
          navigateSection("evidence")
        }
        onExploreIndicators={() =>
          navigateSection("indicators")
        }
      />

      {/* SECTION NAVIGATION */}

      <nav
        className="br-navigation"
        id="br-navigation"
        aria-label={t(
          "Bankruptcy risk sections",
          "Sections du risque de faillite"
        )}
      >

        {sections.map(item => (

          <button
            key={item.id}
            type="button"
            aria-pressed={section === item.id}
            className={
              section === item.id
                ? "br-nav-active"
                : ""
            }
            onClick={() => setSection(item.id)}
          >

            {item.label}

          </button>

        ))}

      </nav>

      {mode === "partial" && (

        <div className="br-insufficient">

          <Info size={18} />

          {t(
            "Available demonstration evidence is insufficient for the complete diagnostic.",
            "Les justificatifs disponibles sont insuffisants pour le diagnostic complet."
          )}

        </div>

      )}

      {/* OVERVIEW */}

      {section === "overview" && (

        <>

          {mode === "empty" && (

            <section className="br-card br-empty">

              <FileSearch
                size={40}
                strokeWidth={1.2}
              />

              <h2>

                {t(
                  "Financial evidence required",
                  "Justificatifs financiers requis"
                )}

              </h2>

              <p>

                {t(
                  "Upload financial statements to begin reviewing financial distress indicators.",
                  "Importez vos états financiers pour commencer l'analyse."
                )}

              </p>

              <Link
                className="br-primary"
                to={uploadPath}
              >

                <Upload size={16} />

                {t(
                  "Upload documents",
                  "Importer des documents"
                )}

              </Link>

            </section>

          )}

          <BankruptcyMetrics
            language={language}
            facts={facts}
          />

          {isDemo && (

            <BankruptcyCharts
              mode={mode}
              language={language}
              facts={facts}
            />

          )}

        </>

      )}

      {/* FINANCIAL INDICATORS */}

      {section === "indicators" && (

        <BankruptcyIndicators
          language={language}
          facts={facts}
        />

      )}

      {/* BANKRUPTCY MODELS */}

      {section === "models" && (

        <ModelEligibility
          language={language}
          mode={mode}
        />

      )}

      {/* WARNING SIGNALS */}

      {section === "warnings" && (

        <EarlyWarningSignals
          language={language}
          facts={facts}
        />

      )}

      {/* DOCUMENT EVIDENCE */}

      {section === "evidence" && (

        <EvidenceReadiness
          language={language}
          mode={mode}
          documentsPath={documentsPath}
        />

      )}

    </div>
  );
}