

import { formatMetric } from "../dashboardData";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "../dashboard.css";
import type { WorkspaceContext } from "../useDashboardWorkspace";

export default function DashboardMetrics({ context }: { context: WorkspaceContext }) {
  const { isFull, isPartial, language, overviewMetrics, selectedMetric, setSelectedMetric, t } = context;
  return (<section className="db-kpi-grid">
                {overviewMetrics.map((metric, index) => {
                  const available =
                    isFull ||
                    (isPartial && metric.availableInPartial);

                  const annotations = [
                    t("Liquidity indicator", "Indicateur de liquidité"),
                    t("Positive margin", "Marge positive"),
                    t("Leverage indicator", "Indicateur d'endettement"),
                  ];

                  const demoPaths = [
                    "M2 34 L20 30 L38 28 L56 23 L76 20 L98 14",
                    "M2 30 C12 30 18 33 28 28 S45 30 55 24 S72 26 82 22 S94 23 98 17",
                    "M2 14 L20 17 L40 21 L60 27 L82 31 L98 33",
                  ];

                  return (
                    <button
                      type="button"
                      className="db-card db-kpi"
                      key={metric.id}
                      onClick={() =>
                        setSelectedMetric(
                          selectedMetric?.id === metric.id
                            ? null
                            : metric
                        )
                      }
                    >
                      <span className="db-kpi-label">
                        {metric.label[language]}
                      </span>

                      <div className="db-kpi-content">
                        <strong className="db-kpi-value">
                          {available
                            ? formatMetric(metric, language)
                            : "—"}
                        </strong>

                        {isFull && (
                          <svg
                            viewBox="0 0 100 45"
                            className="db-sparkline"
                            role="img"
                            aria-label={t(
                              "Illustrative trend",
                              "Tendance illustrative"
                            )}
                          >
                            <path
                              d={demoPaths[index]}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                          </svg>
                        )}
                      </div>

                      <div className="db-kpi-footer">
                        <span
                          className={
                            available ? "db-positive" : "db-muted"
                          }
                        >
                          <i />
                          {available
                            ? annotations[index]
                            : t("Unavailable", "Indisponible")}
                        </span>

                        <small>
                          {available ? "FY 2025" : "—"}
                        </small>
                      </div>
                    </button>
                  );
                })}
              </section>);
}
