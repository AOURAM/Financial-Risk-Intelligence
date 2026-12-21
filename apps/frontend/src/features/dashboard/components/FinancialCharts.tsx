

import { Activity } from "lucide-react";
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "../dashboard.css";
import type { WorkspaceContext } from "../useDashboardWorkspace";

export default function FinancialCharts({ context }: { context: WorkspaceContext }) {
  const { chartColors, chartData, financials, isEmpty, isFull, money, t } = context;
  return (<section className="db-chart-grid">
                <article className="db-card">
                  <div className="db-card-header">
                    <div>
                      <h2>
                        {t(
                          "Financial performance",
                          "Performance financière"
                        )}
                      </h2>

                      <p>
                        {t(
                          "Revenue, operating expenses and cash flow",
                          "Chiffre d'affaires, charges et trésorerie"
                        )}
                      </p>
                    </div>

                    {!isEmpty && (
                      <span className="db-period">
                        {isFull ? "2021–2025" : "2025"}
                      </span>
                    )}
                  </div>

                  {isEmpty ? (
                    <div className="db-empty-chart">
                      <Activity size={30} />
                      {t(
                        "Financial data unavailable",
                        "Données financières indisponibles"
                      )}
                    </div>
                  ) : (
                    <div className="db-chart-container">
                      <ResponsiveContainer width="100%" height={310}>
                        <ComposedChart
                          data={chartData}
                          margin={{
                            top: 12,
                            right: 8,
                            left: 0,
                            bottom: 4,
                          }}
                        >
                          <CartesianGrid
                            vertical={false}
                            stroke={chartColors.grid}
                          />

                          <XAxis
                            dataKey="year"
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fill: chartColors.tick,
                              fontSize: 11,
                            }}
                          />

                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value) => `${value}M`}
                            domain={[0, 160]}
                            ticks={[0, 40, 80, 120, 160]}
                            width={52}
                            tick={{
                              fill: chartColors.tick,
                              fontSize: 11,
                            }}
                          />

                          <Tooltip
                            contentStyle={{
                              background: chartColors.tooltip,
                              border: `1px solid ${chartColors.grid}`,
                              color: chartColors.text,
                              borderRadius: 7,
                            }}
                            itemStyle={{ color: chartColors.text }}
                            labelStyle={{ color: chartColors.text }}
                          />

                          <Legend
                            verticalAlign="top"
                            align="left"
                            wrapperStyle={{
                              fontSize: 11,
                              paddingBottom: 18,
                            }}
                          />

                          <Bar
                            dataKey="revenue"
                            name={t("Revenue", "Chiffre d'affaires")}
                            fill={chartColors.revenue}
                            barSize={14}
                            radius={[3, 3, 0, 0]}
                          />

                          <Bar
                            dataKey="expenses"
                            name={t(
                              "Operating expenses",
                              "Charges opérationnelles"
                            )}
                            fill={chartColors.expenses}
                            barSize={14}
                            radius={[3, 3, 0, 0]}
                          />

                          {isFull && (
                            <Line
                              type="monotone"
                              dataKey="cashFlow"
                              name={t(
                                "Operating cash flow",
                                "Flux opérationnels"
                              )}
                              stroke={chartColors.cashFlow}
                              strokeWidth={1.8}
                              dot={{
                                r: 3.5,
                                fill: chartColors.tooltip,
                              }}
                            />
                          )}
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </article>

                {/* FINANCIAL POSITION */}

                <article className="db-card">
                  <div className="db-card-header">
                    <div>
                      <h2>
                        {t("Financial position", "Situation financière")}
                      </h2>
                      <p>
                        {t(
                          "Assets, liabilities and equity",
                          "Actifs, passifs et capitaux propres"
                        )}
                      </p>
                    </div>
                  </div>

                  {isFull ? (
                    <div className="db-position-content">
                      <span className="db-uppercase">
                        {t("Total assets", "Total des actifs")}
                      </span>

                      <div className="db-position-value">
                        {money(financials.assets)} <small>MAD</small>
                      </div>

                      <div className="db-stacked-bar">
                        <span
                          className="db-assets-current"
                          style={{
                            width: `${
                              (financials.currentAssets /
                                financials.assets) * 100
                            }%`,
                          }}
                        />

                        <span className="db-assets-long" />
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-teal" />
                          {t("Current assets", "Actifs courants")}
                        </span>
                        <strong>
                          {money(financials.currentAssets)} MAD
                        </strong>
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-mist" />
                          {t(
                            "Non-current assets",
                            "Actifs non courants"
                          )}
                        </span>
                        <strong>
                          {money(financials.nonCurrentAssets)} MAD
                        </strong>
                      </div>

                      <div className="db-divider" />

                      <span className="db-uppercase">
                        {t(
                          "Liabilities & equity",
                          "Passifs et capitaux propres"
                        )}
                      </span>

                      <div className="db-position-value">
                        {money(financials.liabilities + financials.equity)}
                        {" "}<small>MAD</small>
                      </div>

                      <div className="db-stacked-bar">
                        <span
                          className="db-assets-equity"
                          style={{
                            width: `${
                              (financials.equity /
                                financials.assets) * 100
                            }%`,
                          }}
                        />

                        <span className="db-assets-liabilities" />
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-gold" />
                          {t("Equity", "Capitaux propres")}
                        </span>
                        <strong>{money(financials.equity)} MAD</strong>
                      </div>

                      <div className="db-position-row">
                        <span>
                          <i className="db-dot-plum" />
                          {t("Liabilities", "Passifs")}
                        </span>
                        <strong>
                          {money(financials.liabilities)} MAD
                        </strong>
                      </div>
                    </div>
                  ) : (
                    <div className="db-empty-chart">
                      {t(
                        "Balance sheet required",
                        "Bilan requis"
                      )}
                    </div>
                  )}
                </article>
              </section>);
}
