
import {
  ArrowRight,
  ChevronDown,
  Info,
  X,
} from "lucide-react";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import type {
  Language,
} from "../../../dashboard/dashboardData";

import {
  cashIndicators,
  cashFieldLabels,
  evaluateCashIndicator,
  formatCash,
} from "../cashFlowData";

import type {
  CashFacts,
  CashIndicator,
} from "../cashFlowData";

type Props = {
  facts: CashFacts;
  language: Language;
  workingCapital?: boolean;
};

const workingCapitalIds = [
  "cash-current",
  "ocf-current",
  "working-capital",
  "wc-impact",
  "operating-wc",
  "dso",
  "dio",
  "dpo",
  "ccc",
  "runway",
];

export default function CashFlowIndicators({
  facts,
  language,
  workingCapital = false,
}: Props) {

  const [showAll, setShowAll] = useState(false);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const detailsRef =
    useRef<HTMLDivElement | null>(null);

  const detailId = useId();

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const indicators = workingCapital
    ? workingCapitalIds
        .map(id =>
          cashIndicators.find(
            indicator => indicator.id === id
          )
        )
        .filter(
          (indicator): indicator is CashIndicator =>
            indicator !== undefined
        )
    : showAll
      ? cashIndicators
      : cashIndicators.slice(0, 6);

  useEffect(() => {

    if (selectedId && detailsRef.current) {

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      detailsRef.current.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
      });

    }

  }, [selectedId, workingCapital]);

  function toggleIndicator(id: string) {

    setSelectedId(current =>
      current === id ? null : id
    );

  }

  function renderCalculation(
    indicator: CashIndicator
  ) {

    const result = evaluateCashIndicator(
      indicator,
      facts
    );

    return (
      <>

        <div className="cf-compact-formula">

          <span>
            {t("Calculation", "Calcul")}
          </span>

          <strong>
            {indicator.formula[language]}
          </strong>

        </div>

        <div className="cf-compact-inputs">

          {indicator.fields.map(field => (

            <div
              key={field}
              className="cf-compact-input-row"
            >

              <span>
                {cashFieldLabels[field][language]}
              </span>

              <strong>
                {formatCash(
                  facts[field],
                  language
                )}
              </strong>

            </div>

          ))}

        </div>

        <div className="cf-compact-result">

          <span>{t("Result", "Résultat")}</span>

          <strong>
            {formatCash(
              result,
              language,
              indicator.unit
            )}
          </strong>

        </div>

        {result === null && (

          <p className="cf-compact-evidence-note">

            {indicator.fields.some(
              field => facts[field] === undefined
            )
              ? t(
                  "Additional financial evidence is required.",
                  "Des justificatifs financiers supplémentaires sont nécessaires."
                )
              : t(
                  "The available inputs do not support this calculation.",
                  "Les données disponibles ne permettent pas ce calcul."
                )}

          </p>

        )}

      </>
    );
  }

  /* =====================================
     WORKING CAPITAL — COMPACT LIST
     ===================================== */

  if (workingCapital) {

    const available = indicators.filter(
      indicator =>
        evaluateCashIndicator(
          indicator,
          facts
        ) !== null
    ).length;

    return (
      <section className="fh-card cf-working-list">

        <div className="cf-working-header">

          <div>

            <h2>
              {t(
                "Working Capital & Liquidity",
                "BFR et liquidité"
              )}
            </h2>

            <p>
              {t(
                "Select an indicator to inspect its calculation.",
                "Sélectionnez un indicateur pour examiner son calcul."
              )}
            </p>

          </div>

          <span className="cf-working-coverage">

            <strong>
              {available}/{indicators.length}
            </strong>

            {" "}

            {t("available", "disponibles")}

          </span>

        </div>

        <div className="cf-working-table-heading">

          <span>
            {t("Indicator", "Indicateur")}
          </span>

          <span>
            {t("Value", "Valeur")}
          </span>

        </div>

        <div className="cf-working-items">

          {indicators.map(indicator => {

            const value = evaluateCashIndicator(
              indicator,
              facts
            );

            const isOpen =
              selectedId === indicator.id;

            const unavailable = value === null;

            return (
              <div
                key={indicator.id}
                className={`cf-working-item ${
                  isOpen ? "is-expanded" : ""
                }`}
              >

                <button
                  type="button"
                  className="cf-working-row"
                  aria-expanded={isOpen}
                  aria-controls={
                    isOpen ? detailId : undefined
                  }
                  onClick={() =>
                    toggleIndicator(indicator.id)
                  }
                >

                  <div className="cf-working-name">

                    <strong>
                      {indicator.label[language]}
                    </strong>

                    {unavailable && (

                      <small>

                        {t(
                          "Evidence required",
                          "Justificatifs requis"
                        )}

                      </small>

                    )}

                  </div>

                  <span
                    className={`cf-working-value ${
                      unavailable
                        ? "is-unavailable"
                        : ""
                    }`}
                  >

                    {formatCash(
                      value,
                      language,
                      indicator.unit
                    )}

                  </span>

                  <ChevronDown
                    size={17}
                    className={`cf-working-chevron ${
                      isOpen ? "is-rotated" : ""
                    }`}
                  />

                </button>

                {isOpen && (

                  <div
                    id={detailId}
                    ref={detailsRef}
                    role="region"
                    aria-label={
                      indicator.label[language]
                    }
                    className="cf-inline-calculation"
                  >

                    {renderCalculation(indicator)}

                  </div>

                )}

              </div>
            );
          })}

        </div>

      </section>
    );

  }

  /* =====================================
   
  /* =====================================
     OVERVIEW — COMPACT EXPANDABLE CARDS
     ===================================== */

  return (
    <section className="cf-indicators">

      <div className="cf-section-heading">

        <div>

          <h2>
            {t(
              "Key Cash Flow Indicators",
              "Indicateurs clés de trésorerie"
            )}
          </h2>

          <p>
            {t(
              "Select an indicator to view its calculation.",
              "Sélectionnez un indicateur pour voir son calcul."
            )}
          </p>

        </div>

        <button
          type="button"
          className="cf-text-button"
          onClick={() => {
            setShowAll(!showAll);
            setSelectedId(null);
          }}
        >

          {showAll
            ? t("Show less", "Afficher moins")
            : t("View all indicators", "Tous les indicateurs")}

          <ArrowRight size={15} />

        </button>

      </div>

      <div className="cf-metric-grid cf-overview-grid">

        {indicators.map(indicator => {

          const value = evaluateCashIndicator(
            indicator,
            facts
          );

          const isOpen =
            selectedId === indicator.id;

          return (

            <article
              key={indicator.id}
              className={`cf-overview-item cf-${indicator.color} ${
                isOpen ? "is-expanded" : ""
              }`}
            >

              <button
                type="button"
                className="cf-metric"
                aria-expanded={isOpen}
                aria-controls={
                  isOpen ? detailId : undefined
                }
                onClick={() =>
                  toggleIndicator(indicator.id)
                }
              >

                <div className="cf-metric-title">

                  <span>
                    <i className="cf-indicator-accent" />

                    {indicator.label[language]}
                  </span>

                  <ChevronDown
                    size={15}
                    className={
                      isOpen ? "cf-chevron-open" : ""
                    }
                  />

                </div>

                <strong className="cf-metric-number">

                  {formatCash(
                    value,
                    language,
                    indicator.unit
                  )}

                </strong>

                <div className="cf-metric-footer">

                  <span>

                    {value === null
                      ? t(
                          "Evidence required",
                          "Justificatifs requis"
                        )
                      : t(
                          "View calculation",
                          "Voir le calcul"
                        )}

                  </span>

                  <Info size={13} />

                </div>

              </button>

              {isOpen && (

                <div
                  id={detailId}
                  ref={detailsRef}
                  className="cf-overview-calculation"
                  role="region"
                  aria-label={
                    indicator.label[language]
                  }
                >

                  {renderCalculation(indicator)}

                </div>

              )}

            </article>

          );
        })}

      </div>

    </section>
  );
}
