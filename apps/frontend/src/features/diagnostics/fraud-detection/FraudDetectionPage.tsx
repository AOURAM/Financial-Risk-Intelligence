import { useEffect, useRef, useState } from "react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  AlertTriangle,
  ArrowRight,
  CircleCheck,
  Clock,
  FileText,
  Info,
  Search,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import DashboardPage from "../../dashboard/DashboardPage";

import {
  sampleCompany,
  sampleFinancials,
} from "../../dashboard/dashboardData";

import type {
  Language,
  DashboardMode,
} from "../../dashboard/dashboardData";

import {
  useCompanyStore,
} from "../../companies/companyStore";

import {
  fraudDimensions,
  fraudSignals,
  demoObservations,
  demoTransactions,
  demoMonthlyRevenue,
  evidenceCategories,
  priorityLabels,
  statusLabels,
  getEvidence,
  getEvaluatedSignals,
  formatMAD,
  decemberShare,
} from "./fraudDetectionData";

import type {
  FraudDimension,
  Observation,
  ReviewStatus,
} from "./fraudDetectionData";

import "../financial-health/financial-health.css";
import "./fraud-detection.css";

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

function FraudWorkspace({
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
        behavior: "smooth",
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

  return (
    <div className="fri-financial-health fri-fraud">

      {/* PAGE HEADER */}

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

      {/* EMPTY WORKSPACE */}

      {!isDemo ? (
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

      ) : (
        <>

          {/* EXECUTIVE SUMMARY */}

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

          {/* DIMENSION NAVIGATION */}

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

          {/* TRANSACTION SCATTER */}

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
                            fill="var(--db-teal)"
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
                        <i className="fd-dot fd-dot-teal" />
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

          {/* INVESTIGATION QUEUE */}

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
      )}

      {/* EVIDENCE CHECKLIST */}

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

    </div>
  );
}