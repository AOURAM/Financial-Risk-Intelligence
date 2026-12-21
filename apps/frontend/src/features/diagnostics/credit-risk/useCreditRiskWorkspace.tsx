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
