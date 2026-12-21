import { ArrowRight } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { demoFacilities, demoMaturities, formatCreditValue } from "../creditRiskData";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskCharts({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { changeDimension, debtService, dimension, extended, facts, hasStructure, language, money, repaymentData, t, tooltipStyle, unavailable, year } = workspace;

  return (
    <>
{(dimension === "overview" ||
            dimension === "repayment" ||
            dimension === "leverage") && (

            <div className="fh-chart-grid">

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t("Repayment capacity", "Capacité de remboursement")}
                  </h2>

                  <p>
                    {t(
                      "Available cash flow and scheduled debt service",
                      "Flux disponibles et service contractuel de la dette"
                    )}{" · MAD M"}
                  </p>
                </div>

                {extended ? (
                  <>
                    <div className="cr-repayment-values">

                      <div>
                        <span>CFADS</span>
                        <strong>{money(facts.cfads)}</strong>
                      </div>

                      <div>
                        <span>
                          {t("Debt service", "Service de la dette")}
                        </span>
                        <strong>{money(debtService)}</strong>
                      </div>

                    </div>

                    <div className="fh-chart">

                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >

                        <BarChart data={repaymentData}>

                          <CartesianGrid
                            vertical={false}
                            stroke="var(--db-border)"
                          />

                          <XAxis
                            dataKey="name"
                            stroke="var(--db-muted)"
                            tickLine={false}
                            fontSize={11}
                          />

                          <YAxis
                            stroke="var(--db-muted)"
                            tickLine={false}
                            fontSize={11}
                          />

                          <Tooltip
                            contentStyle={tooltipStyle}
                          />

                          <Bar
                            dataKey="available"
                            name="CFADS"
                            fill="var(--dr-blue)"
                            maxBarSize={65}
                            radius={[5, 5, 0, 0]}
                          />

                          <Bar
                            dataKey="service"
                            name={t("Debt service", "Service de la dette")}
                            fill="var(--db-gold)"
                            maxBarSize={65}
                            radius={[5, 5, 0, 0]}
                          />

                        </BarChart>
                      </ResponsiveContainer>

                    </div>

                    <p className="cr-chart-note">
                      {t(
                        "CFADS is a separate fictional input, not assumed to equal operating cash flow.",
                        "Le CFADS est une donnée fictive distincte des flux opérationnels."
                      )}
                    </p>
                  </>
                ) : unavailable(
                  t(
                    "A debt repayment schedule and eligible cash flow inputs are required.",
                    "Un échéancier de remboursement et des flux éligibles sont nécessaires."
                  )
                )}

              </section>

              <section className="fh-card">

                <div className="fh-card-heading">
                  <h2>
                    {t("Capital structure", "Structure du capital")}
                  </h2>

                  <p>FY {year}</p>
                </div>

                {hasStructure ? (
                  <>

                    <div className="fh-position-block">

                      <span>
                        {t("Financial debt", "Dette financière")}
                      </span>

                      <strong>{money(facts.debt)}</strong>

                    </div>

                    <div className="fh-stacked-bar cr-capital-bar">

                      {[
                        {
                          amount: facts.equity!,
                          color: "fh-bar-gold",
                        },
                        {
                          amount: facts.debt!,
                          color: "fh-bar-teal",
                        },
                        {
                          amount: facts.liabilities! - facts.debt!,
                          color: "fh-bar-plum",
                        },
                      ].map(item => (
                        <span
                          key={item.color}
                          className={item.color}
                          style={{
                            width: `${
                              item.amount /
                              (facts.equity! + facts.liabilities!) *
                              100
                            }%`,
                          }}
                        />
                      ))}

                    </div>

                    {[
                      {
                        label: t("Equity", "Capitaux propres"),
                        amount: facts.equity!,
                        color: "fh-dot-gold",
                      },
                      {
                        label: t("Financial debt", "Dette financière"),
                        amount: facts.debt!,
                        color: "fh-dot-teal",
                      },
                      {
                        label: t("Other liabilities", "Autres passifs"),
                        amount: facts.liabilities! - facts.debt!,
                        color: "fh-dot-plum",
                      },
                    ].map(item => (
                      <div
                        key={item.color}
                        className="fh-position-line cr-capital-line"
                      >
                        <span>
                          <i className={`fh-dot ${item.color}`} />
                          {item.label}
                        </span>

                        <b>{money(item.amount)}</b>
                      </div>
                    ))}

                    <div className="cr-capital-total">
                      <span>
                        {t("Total financing", "Financement total")}
                      </span>

                      <strong>
                        {money(facts.equity! + facts.liabilities!)}
                      </strong>
                    </div>

                  </>
                ) : unavailable(
                  t(
                    "Comparable balance sheet figures are required.",
                    "Des données de bilan comparables sont nécessaires."
                  )
                )}

              </section>

            </div>
          )}

          {/* Debt portfolio */}

          {(dimension === "overview" ||
            dimension === "exposure") && (

            <section className="fh-card">

              <div className="fh-card-heading fh-heading-row">

                <div>
                  <h2>
                    {t("Debt portfolio", "Portefeuille de dettes")}
                  </h2>

                  <p>
                    {t(
                      "Outstanding facilities and repayment maturity",
                      "Financements en cours et échéances"
                    )}
                  </p>
                </div>

                {dimension === "overview" && (
                  <button
                    type="button"
                    className="fh-link"
                    onClick={() => changeDimension("exposure")}
                  >
                    {t("View portfolio", "Voir le portefeuille")}
                    <ArrowRight size={15} />
                  </button>
                )}

              </div>

              {extended ? (
                <>

                  <div className="cr-portfolio-summary">

                    <div>
                      <span>
                        {t("Total outstanding", "Encours total")}
                      </span>
                      <strong>{money(facts.debt)}</strong>
                    </div>

                    <div>
                      <span>
                        {t("Credit facilities", "Financements")}
                      </span>
                      <strong>{demoFacilities.length}</strong>
                    </div>

                    <div>
                      <span>
                        {t("Due within 12 months", "Échéances sous 12 mois")}
                      </span>
                      <strong>{money(facts.shortTermDebt)}</strong>
                    </div>

                  </div>

                  <div className="cr-maturities">

                    <h3>
                      {t("Maturity profile", "Profil des échéances")}
                    </h3>

                    {demoMaturities.map(item => (
                      <div
                        className="cr-maturity-row"
                        key={item.period}
                      >
                        <span>{item.period}</span>

                        <div className="cr-maturity-track">
                          <div
                            style={{
                              width: `${
                                item.amount / facts.debt! * 100
                              }%`,
                            }}
                          />
                        </div>

                        <strong>{money(item.amount)}</strong>
                      </div>
                    ))}

                  </div>

                  <div className="fh-table-wrapper">

                    <table className="fh-table">

                      <thead>
                        <tr>
                          <th>{t("Facility", "Financement")}</th>
                          <th>{t("Lender", "Prêteur")}</th>
                          <th>{t("Outstanding", "Encours")}</th>
                          <th>{t("Interest rate", "Taux")}</th>
                          <th>{t("Maturity", "Échéance")}</th>
                        </tr>
                      </thead>

                      <tbody>
                        {demoFacilities.map(item => (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.id}</strong>
                              <small>{item.type[language]}</small>
                            </td>

                            <td>
                              {t("Lender", "Prêteur")} {item.lender}
                            </td>

                            <td>{money(item.outstanding)}</td>

                            <td>
                              {formatCreditValue(
                                item.rate,
                                "percent",
                                language
                              )}

                              <small>
                                {item.variable
                                  ? t("Variable", "Variable")
                                  : t("Fixed", "Fixe")}
                              </small>
                            </td>

                            <td>{item.maturity}</td>
                          </tr>
                        ))}
                      </tbody>

                    </table>

                  </div>
                </>
              ) : unavailable(
                t(
                  "Aggregate debt may be reported, but individual facilities and contractual maturities are unavailable.",
                  "La dette totale peut être disponible, mais les financements individuels et les échéances sont indisponibles."
                )
              )}

            </section>
          )}

          {/* Payment behaviour */}

          {dimension === "payment" && (
            <section className="fh-card">

              <div className="fh-card-heading">
                <h2>
                  {t("Payment history", "Historique des paiements")}
                </h2>
              </div>

              {unavailable(
                t(
                  "Actual payment records are required. Financial statements and loan schedules alone cannot establish on-time payment behaviour.",
                  "Les données de paiements réels sont nécessaires. Les états financiers et les échéanciers ne suffisent pas."
                )
              )}

            </section>
          )}
    </>
  );
}
