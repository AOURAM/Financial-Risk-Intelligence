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
