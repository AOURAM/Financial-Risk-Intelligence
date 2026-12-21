import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import {
  bankruptcyIndicators,
  resilienceHistory,
  formatBankruptcy,
} from "../bankruptcy-risk.data";

import { translate } from "../bankruptcy-risk.i18n";

import type {
  BankruptcyProps,
  DashboardMode,
} from "../bankruptcy-risk.types";

type Props = BankruptcyProps & {
  mode: DashboardMode;
};

const tooltipStyle = {
  background: "var(--db-surface)",
  border: "1px solid var(--db-border)",
  color: "var(--db-ink)",
  borderRadius: 7,
};

const axisStyle = {
  fill: "var(--db-muted)",
  fontSize: 11,
};

export default function BankruptcyCharts({
  facts,
  language,
  mode,
}: Props) {

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const available = bankruptcyIndicators.filter(
    indicator => indicator.calculate(facts) !== null
  ).length;

  const missing =
    bankruptcyIndicators.length - available;

  const capital = [
    {
      name: t("Equity", "Capitaux propres"),
      value: facts.equity ?? 0,
      color: "var(--db-teal)",
    },
    {
      name: t("Liabilities", "Passifs"),
      value: facts.liabilities ?? 0,
      color: "var(--db-gold)",
    },
  ];

  const capitalTotal = capital.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const obligations = [
    {
      name: t("Current assets", "Actifs courants"),
      amount: facts.currentAssets,
      color: "var(--db-teal)",
    },
    {
      name: t(
        "Current liabilities",
        "Passifs courants"
      ),
      amount: facts.currentLiabilities,
      color: "var(--db-gold)",
    },
    {
      name: t("Cash balance", "Trésorerie"),
      amount: facts.cash,
      color: "var(--br-blue, #2f5f8f)",
    },
  ];

  const maximumObligation = Math.max(
    facts.currentAssets ?? 0,
    facts.currentLiabilities ?? 0,
    facts.cash ?? 0,
    1
  );

  const cashHistory = [
    {
      year: "2024",
      cash: facts.previousCash,
    },
    {
      year: "2025",
      cash: facts.cash,
    },
  ];

  const cashMovement =
    facts.cash !== undefined &&
    facts.previousCash !== undefined
      ? facts.cash - facts.previousCash
      : null;

  const cashMovementPercent =
    facts.cash !== undefined &&
    facts.previousCash !== undefined &&
    facts.previousCash > 0
      ? (facts.cash / facts.previousCash - 1) * 100
      : null;

  const hasCapital =
    mode === "full" &&
    facts.assets !== undefined &&
    facts.equity !== undefined &&
    facts.liabilities !== undefined &&
    facts.equity >= 0 &&
    facts.liabilities >= 0 &&
    capitalTotal > 0;

  const hasObligations =
    mode === "full" &&
    obligations.every(
      item =>
        item.amount !== undefined &&
        item.amount >= 0
    );

  const hasCashHistory =
    mode === "full" &&
    facts.cash !== undefined &&
    facts.previousCash !== undefined;

  const noData = (
    <div className="br-no-data">
      {t(
        "Additional financial evidence required.",
        "Informations financières supplémentaires requises."
      )}
    </div>
  );

  return (

    <div className="br-charts">

      {/* =====================================
          PRIMARY CHARTS
          ===================================== */}

      <div className="br-chart-grid">

        {/* FINANCIAL RESILIENCE */}

        <section className="br-card">

          <h2>
            {t(
              "Financial resilience over time",
              "Évolution de la résilience financière"
            )}
          </h2>

          <p>
            {t(
              "Operating cash flow and available net profit · M MAD",
              "Flux opérationnels et résultat net disponible · M MAD"
            )}
          </p>

          {mode === "full" ? (

            <div className="br-chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <ComposedChart
                  data={resilienceHistory}
                  margin={{
                    top: 15,
                    right: 10,
                    bottom: 5,
                    left: 0,
                  }}
                >

                  <CartesianGrid
                    stroke="var(--db-border)"
                    vertical={false}
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="year"
                    tick={axisStyle}
                    tickLine={false}
                    axisLine={{
                      stroke: "var(--db-border)",
                    }}
                  />

                  <YAxis
                    tick={axisStyle}
                    tickLine={false}
                    axisLine={false}
                    width={45}
                    tickFormatter={value => `${value}M`}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{
                      fill: "var(--db-hover)",
                    }}
                  />

                  <Legend
                    iconType="square"
                    iconSize={9}
                  />

                  <Bar
                    dataKey="cashFlow"
                    name={t(
                      "Operating cash flow",
                      "Flux opérationnels"
                    )}
                    fill="var(--db-teal)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={34}
                  />

                  <Line
                    type="linear"
                    dataKey="profit"
                    name={t(
                      "Net profit",
                      "Résultat net"
                    )}
                    stroke="var(--db-plum)"
                    strokeWidth={2.5}
                    connectNulls={false}
                    dot={{
                      r: 4,
                      fill: "var(--db-plum)",
                      stroke: "var(--db-surface)",
                      strokeWidth: 1.5,
                    }}
                    activeDot={{
                      r: 5,
                    }}
                  />

                </ComposedChart>

              </ResponsiveContainer>

            </div>

          ) : noData}

        </section>

        {/* CAPITAL STRUCTURE */}

        <section className="br-card">

          <h2>
            {t(
              "Capital structure",
              "Structure financière"
            )}
          </h2>

          <p>
            {t(
              "Equity and liabilities composition",
              "Composition des capitaux propres et des passifs"
            )}
          </p>

          {hasCapital ? (

            <>

              <div className="br-donut">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <PieChart>

                    <Pie
                      data={capital}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="72%"
                      outerRadius="94%"
                      paddingAngle={2}
                      stroke="none"
                    >

                      {capital.map(item => (

                        <Cell
                          key={item.name}
                          fill={item.color}
                        />

                      ))}

                    </Pie>

                    <Tooltip
                      contentStyle={tooltipStyle}
                    />

                  </PieChart>

                </ResponsiveContainer>

                {/* DONUT CENTER */}

                <div className="br-donut-center">

                  <small>
                    {t(
                      "Total assets",
                      "Total des actifs"
                    )}
                  </small>

                  <strong>
                    {facts.assets === undefined
                      ? "—"
                      : `${facts.assets.toLocaleString(
                          language === "fr"
                            ? "fr-FR"
                            : "en-US",
                          {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                          }
                        )}M`}
                  </strong>

                  <span>MAD</span>

                </div>

              </div>

              {capital.map(item => (

                <div
                  className="br-detail-row"
                  key={item.name}
                >

                  <span>

                    <i
                      className="br-legend-dot"
                      style={{
                        background: item.color,
                      }}
                    />

                    {item.name}

                  </span>

                  <strong>

                    {formatBankruptcy(
                      item.value,
                      language
                    )}

                    {" · "}

                    {formatBankruptcy(
                      (item.value / capitalTotal) * 100,
                      language,
                      "percent"
                    )}

                  </strong>

                </div>

              ))}

            </>

          ) : noData}

        </section>

      </div>

      {/* =====================================
          SECONDARY CHARTS
          ===================================== */}

      <div className="br-chart-grid-small">

        {/* SHORT-TERM OBLIGATIONS */}

        <section className="br-card">

          <h2>
            {t(
              "Short-term obligations",
              "Obligations à court terme"
            )}
          </h2>

          <p>
            {t(
              "Liquidity composition · M MAD",
              "Composition de la liquidité · M MAD"
            )}
          </p>

          {hasObligations ? (

            <div className="br-obligations">

              {obligations.map(item => (

                <div key={item.name}>

                  <div className="br-bar-label">

                    <span>
                      {item.name}
                    </span>

                    <strong>
                      {formatBankruptcy(
                        item.amount,
                        language
                      )}
                    </strong>

                  </div>

                  <div className="br-progress-track">

                    <div
                      style={{
                        width: `${Math.max(
                          0,
                          Math.min(
                            100,
                            ((item.amount ?? 0) /
                              maximumObligation) * 100
                          )
                        )}%`,

                        background: item.color,
                      }}
                    />

                  </div>

                </div>

              ))}

            </div>

          ) : noData}

        </section>

        {/* CASH BALANCE EVOLUTION */}

        <section className="br-card">

          <h2>
            {t(
              "Cash balance evolution",
              "Évolution de la trésorerie"
            )}
          </h2>

          <p>FY 2024 – FY 2025 · M MAD</p>

          {hasCashHistory ? (

            <>

              <div className="br-mini-chart">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <BarChart
                    data={cashHistory}
                    margin={{
                      top: 10,
                      right: 5,
                      bottom: 5,
                      left: 0,
                    }}
                  >

                    <CartesianGrid
                      vertical={false}
                      stroke="var(--db-border)"
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="year"
                      tick={axisStyle}
                      tickLine={false}
                      axisLine={{
                        stroke: "var(--db-border)",
                      }}
                    />

                    <YAxis
                      tick={axisStyle}
                      domain={[
                        (minimum: number) =>
                          Math.min(0, minimum),
                        "auto",
                      ]}
                      tickLine={false}
                      axisLine={false}
                      width={40}
                      tickFormatter={value => `${value}M`}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{
                        fill: "var(--db-hover)",
                      }}
                    />

                    <Bar
                      dataKey="cash"
                      name={t(
                        "Cash balance",
                        "Trésorerie"
                      )}
                      fill="var(--br-blue, #2f5f8f)"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={38}
                    />

                  </BarChart>

                </ResponsiveContainer>

              </div>

              <div className="br-detail-row">

                <span>
                  {t(
                    "Cash movement",
                    "Variation de trésorerie"
                  )}
                </span>

                <strong
                  style={{
                    color:
                      cashMovement !== null &&
                      cashMovement < 0
                        ? "var(--db-attention)"
                        : "var(--db-teal)",
                  }}
                >

                  {formatBankruptcy(
                    cashMovement,
                    language
                  )}

                </strong>

              </div>

              <div className="br-detail-row">

                <span>
                  {t(
                    "Year-over-year",
                    "Variation annuelle"
                  )}
                </span>

                <strong>

                  {formatBankruptcy(
                    cashMovementPercent,
                    language,
                    "percent"
                  )}

                </strong>

              </div>

            </>

          ) : noData}

        </section>

        {/* INDICATOR AVAILABILITY */}

        <section className="br-card">

          <h2>
            {t(
              "Indicator availability",
              "Disponibilité des indicateurs"
            )}
          </h2>

          <p>
            {t(
              "Based on available calculation inputs",
              "Selon les données de calcul disponibles"
            )}
          </p>

          <div className="br-availability-number">

            <strong>
              {available}
            </strong>

            <span>
              / {bankruptcyIndicators.length}
            </span>

          </div>

          <div className="br-availability-bar">

            <div
              style={{
                flex: available,
                background: "var(--db-teal)",
              }}
            />

            <div
              style={{
                flex: missing,
                background: "var(--db-gold)",
              }}
            />

          </div>

          <div className="br-detail-row">

            <span>

              <i
                className="br-legend-dot"
                style={{
                  background: "var(--db-teal)",
                }}
              />

              {t(
                "Calculable",
                "Calculables"
              )}

            </span>

            <strong>
              {available}
            </strong>

          </div>

          <div className="br-detail-row">

            <span>

              <i
                className="br-legend-dot"
                style={{
                  background: "var(--db-gold)",
                }}
              />

              {t(
                "Unavailable",
                "Indisponibles"
              )}

            </span>

            <strong>
              {missing}
            </strong>

          </div>

        </section>

      </div>

    </div>

  );

}