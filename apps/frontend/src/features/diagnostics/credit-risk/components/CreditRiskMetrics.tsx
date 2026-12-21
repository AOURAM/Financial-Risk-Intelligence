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
