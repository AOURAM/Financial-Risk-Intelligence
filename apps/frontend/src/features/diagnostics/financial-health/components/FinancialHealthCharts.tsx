import { BarChart3, FolderOpen } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ComposedChart, Bar } from "recharts";
import { getFacts, calculateIndicator, formatValue } from "../financialHealthData";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthCharts({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { currentIndicators, dimension, facts, historicalData, language, mode, t, year } = workspace;

function renderUnavailableChart() {
    return (
      <div className="fh-unavailable-chart">
        <BarChart3 size={30} />
        <strong>
          {t("Insufficient comparable history", "Historique comparable insuffisant")}
        </strong>
        <p>
          {t(
            "Additional comparable financial records are required.",
            "Des données financières comparables supplémentaires sont nécessaires."
          )}
        </p>
      </div>
    );
  }

function renderOverviewCharts() {
    const hasHistory = historicalData.filter(
      item => item.revenue !== null
    ).length >= 2;

    const hasPosition =
      facts.assets !== undefined &&
      facts.assets > 0 &&
      facts.currentAssets !== undefined &&
      facts.equity !== undefined &&
      facts.liabilities !== undefined &&
      Math.abs(
        facts.assets - facts.equity - facts.liabilities
      ) < 0.001;

    return (
      <div className="fh-chart-grid">
        <section className="fh-card">
          <div className="fh-card-heading">
            <h2>
              {t(
                "Financial performance over time",
                "Évolution de la performance financière"
              )}
            </h2>
            <p>{t("Comparable annual values", "Valeurs annuelles comparables")} · MAD M</p>
          </div>

          {hasHistory ? (
            <>
              <div className="fh-chart-legend">
                <span>
                  <i className="fh-dot fh-dot-teal" />
                  {t("Revenue", "Chiffre d'affaires")}
                </span>
                <span>
                  <i className="fh-dot dr-dot-blue" />
                  {t("Operating cash flow", "Flux opérationnels")}
                </span>
                <span><i className="fh-dot fh-dot-plum" />{t("Net profit", "Résultat net")}</span>
              </div>

              <div className="fh-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={historicalData}
                    barGap={7}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      vertical={false}
                      stroke="var(--db-border)"
                    />

                    <XAxis
                      dataKey="year"
                      tickLine={false}
                      axisLine={false}
                      stroke="var(--db-muted)"
                      fontSize={12}
                    />

                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      stroke="var(--db-muted)"
                      fontSize={11}
                      width={45}
                    />

                    <Tooltip
                      contentStyle={{
                        background: "var(--db-surface)",
                        border: "1px solid var(--db-border)",
                        color: "var(--db-ink)",
                        borderRadius: 7,
                      }}
                      labelStyle={{ color: "var(--db-ink)" }}
                    />

                    <Bar
                      dataKey="revenue"
                      name={t("Revenue", "Chiffre d'affaires")}
                      fill="var(--db-teal)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />

                    <Bar
                      dataKey="cashFlow"
                      name={t("Operating cash flow", "Flux opérationnels")}
                      fill="var(--dr-blue)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={32}
                    />
                    <Line type="linear" dataKey="profit" name={t("Net profit", "Résultat net")} stroke="var(--db-plum)" strokeWidth={2.5} connectNulls={false} dot={{ r: 3 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            renderUnavailableChart()
          )}
        </section>

        <section className="fh-card">
          <div className="fh-card-heading">
            <h2>{t("Financial structure", "Structure financière")}</h2>
            <p>FY {year}</p>
          </div>

          {hasPosition ? (
            <>
              <div className="fh-position-block">
                <span>{t("Total assets", "Total actif")}</span>
                <strong>
                  {formatValue(facts.assets!, "money", language)}
                </strong>

                <div className="fh-stacked-bar">
                  <span
                    className="fh-bar-teal"
                    style={{
                      width: `${facts.currentAssets! / facts.assets! * 100}%`,
                    }}
                  />
                  <span
                    className="fh-bar-mist"
                    style={{
                      width: `${(facts.assets! - facts.currentAssets!) / facts.assets! * 100}%`,
                    }}
                  />
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-teal" />
                    {t("Current assets", "Actifs courants")}
                  </span>
                  <b>
                    {formatValue(facts.currentAssets!, "money", language)}
                  </b>
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-mist" />
                    {t("Non-current assets", "Actifs non courants")}
                  </span>
                  <b>
                    {formatValue(
                      facts.assets! - facts.currentAssets!,
                      "money",
                      language
                    )}
                  </b>
                </div>
              </div>

              <div className="fh-position-block">
                <span>
                  {t("Liabilities & equity", "Passifs et capitaux propres")}
                </span>

                <strong>
                  {formatValue(
                    facts.liabilities! + facts.equity!,
                    "money",
                    language
                  )}
                </strong>

                <div className="fh-stacked-bar">
                  <span
                    className="fh-bar-gold"
                    style={{
                      width: `${facts.equity! / facts.assets! * 100}%`,
                    }}
                  />
                  <span
                    className="fh-bar-plum"
                    style={{
                      width: `${facts.liabilities! / facts.assets! * 100}%`,
                    }}
                  />
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-gold" />
                    {t("Equity", "Capitaux propres")}
                  </span>
                  <b>
                    {formatValue(facts.equity!, "money", language)}
                  </b>
                </div>

                <div className="fh-position-line">
                  <span>
                    <i className="fh-dot fh-dot-plum" />
                    {t("Liabilities", "Passifs")}
                  </span>
                  <b>
                    {formatValue(facts.liabilities!, "money", language)}
                  </b>
                </div>
              </div>
            </>
          ) : (
            <div className="fh-unavailable-chart">
              <FolderOpen size={29} />
              <strong>
                {t("Balance sheet data unavailable", "Données du bilan indisponibles")}
              </strong>
              <p>
                {t(
                  "Financial position cannot be displayed without reconciled balance sheet figures.",
                  "La situation financière nécessite des données de bilan réconciliées."
                )}
              </p>
            </div>
          )}
        </section>
      </div>
    );
  }

function renderDimensionChart() {
    const trendIndicator =
      currentIndicators.find(indicator => {
        const values = historicalData.filter(item =>
          calculateIndicator(
            indicator,
            getFacts(item.year, mode)
          ) !== null
        );

        return values.length >= 2;
      });

    const trendData = trendIndicator
      ? historicalData.map(item => ({
          year: item.year,
          value: calculateIndicator(
            trendIndicator,
            getFacts(item.year, mode)
          ),
        }))
      : [];

    return (
      <section className="fh-card">
        <div className="fh-card-heading">
          <h2>
            {trendIndicator
              ? trendIndicator.label[language]
              : t("Historical evolution", "Évolution historique")}
          </h2>

          <p>
            {t("Comparable annual reporting periods", "Périodes annuelles comparables")}
          </p>
        </div>

        {trendIndicator ? (
          <div className="fh-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{ top: 15, right: 20, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="var(--db-border)"
                />

                <XAxis
                  dataKey="year"
                  stroke="var(--db-muted)"
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="var(--db-muted)"
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "var(--db-surface)",
                    border: "1px solid var(--db-border)",
                    color: "var(--db-ink)",
                  }}
                  labelStyle={{ color: "var(--db-ink)" }}
                />

                <Line
                  dataKey="value"
                  name={trendIndicator.label[language]}
                  type="linear"
                  stroke="var(--db-teal)"
                  strokeWidth={2.5}
                  connectNulls={false}
                  dot={{ r: 4, fill: "var(--db-teal)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          renderUnavailableChart()
        )}
      </section>
    );
  }

  return (
    <>
{dimension === "overview"
            ? renderOverviewCharts()
            : renderDimensionChart()}
    </>
  );
}
