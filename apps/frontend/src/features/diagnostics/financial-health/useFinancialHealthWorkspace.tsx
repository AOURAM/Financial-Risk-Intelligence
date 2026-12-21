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
