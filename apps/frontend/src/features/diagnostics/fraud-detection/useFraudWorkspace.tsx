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
