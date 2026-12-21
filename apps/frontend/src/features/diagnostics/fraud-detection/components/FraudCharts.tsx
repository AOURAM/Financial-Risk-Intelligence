import { ArrowRight } from "lucide-react";
import { ResponsiveContainer, ScatterChart, Scatter, BarChart, Bar, Cell, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { fraudDimensions, fraudSignals, demoTransactions, decemberShare } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudCharts({ workspace }: { workspace: FraudWorkspaceState }) {
  const { activeObservations, changeDimension, dimension, evaluatedSignals, extended, language, months, observations, openObservation, renderUnavailable, revenueData, setTimelineWindow, t, timelineData, timelineWindow, tooltipStyle } = workspace;

  return (
    <>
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
                            fill="var(--dr-blue)"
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
                        <i className="fd-dot dr-dot-blue" />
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
    </>
  );
}
