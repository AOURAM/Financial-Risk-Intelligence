
import { useState } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";

import {
  RotateCcw,
  AlertTriangle,
} from "lucide-react";

import type {
  Language,
} from "../../../dashboard/dashboardData";

import {
  buildForecast,
  formatCash,
  cashChartStyle,
} from "../cashFlowData";

import type {
  CashFacts,
} from "../cashFlowData";

type Props = {
  facts: CashFacts;
  language: Language;
  enabled: boolean;
};

export default function CashFlowForecast({
  facts,
  language,
  enabled,
}: Props) {

  const [delay, setDelay] = useState(false);
  const [expenseChange, setExpenseChange] = useState(0);
  const [threshold, setThreshold] = useState(15);

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  if (!enabled || facts.cash === undefined) {

    return (
      <section className="fh-card">

        <h2>
          {t("13-week cash forecast", "Prévision à 13 semaines")}
        </h2>

        <div className="cf-unavailable">
          <AlertTriangle size={28} />

          <strong>
            {t("Forecast unavailable", "Prévision indisponible")}
          </strong>

          <p>
            {t(
              "A starting cash balance and dated receipts and payment schedules are required.",
              "Un solde initial et des échéanciers d'encaissements et de paiements sont nécessaires."
            )}
          </p>
        </div>

      </section>
    );
  }

  const rows = buildForecast(
    facts.cash,
    delay,
    expenseChange
  );

  const endingCash = rows[rows.length - 1].closing;

  const minimumCash = Math.min(
    ...rows.map(row => row.closing)
  );

  const belowThreshold = rows.filter(
    row => row.closing < threshold
  ).length;

  return (
    <div className="cf-forecast">

      <div className="cf-notice">
        <AlertTriangle size={17} />

        {t(
          "Illustrative scenario using fictional weekly cash schedules. This is not a verified forecast.",
          "Scénario illustratif utilisant des échéanciers fictifs. Il ne s'agit pas d'une prévision vérifiée."
        )}
      </div>

      <section className="fh-card">

        <div className="cf-section-heading">

          <div>

            <h2>
              {t("Forecast assumptions", "Hypothèses de prévision")}
            </h2>

            <p>
              {t(
                "Explore how cash timing and expenses affect liquidity.",
                "Explorez l'effet des délais et des dépenses sur la liquidité."
              )}
            </p>

          </div>

          <button
            type="button"
            className="cf-text-button"
            onClick={() => {
              setDelay(false);
              setExpenseChange(0);
              setThreshold(15);
            }}
          >
            <RotateCcw size={15} />

            {t("Reset", "Réinitialiser")}

          </button>

        </div>

        <div className="cf-forecast-controls">

          <label>

            {t("Customer receipts", "Encaissements clients")}

            <select
              value={delay ? "delay" : "normal"}
              onChange={event =>
                setDelay(event.target.value === "delay")
              }
            >
              <option value="normal">
                {t("Expected timing", "Délais prévus")}
              </option>

              <option value="delay">
                {t("Delayed by one week", "Retard d'une semaine")}
              </option>
            </select>

          </label>

          <label>

            {t("Operating expenses", "Charges opérationnelles")}

            <select
              value={expenseChange}
              onChange={event =>
                setExpenseChange(Number(event.target.value))
              }
            >

              <option value={-8}>−8%</option>
              <option value={0}>0%</option>
              <option value={8}>+8%</option>

            </select>

          </label>

          <label>

            {t("Minimum cash threshold (M MAD)", "Seuil minimal (M MAD)")}

            <input
              type="number"
              min={0}
              value={threshold}
              onChange={event =>
                setThreshold(
                  Math.max(0, Number(event.target.value) || 0)
                )
              }
            />

          </label>

        </div>

        {delay && (
          <p className="cf-forecast-note">
            {t(
              "The final week's delayed receipts fall outside the forecast horizon.",
              "Les encaissements retardés de la dernière semaine sortent de l'horizon de prévision."
            )}
          </p>
        )}

      </section>

      <div className="cf-metric-grid">

        <div className="cf-metric cf-teal">

          <span>{t("Projected closing cash", "Trésorerie finale projetée")}</span>

          <strong className="cf-metric-number">
            {formatCash(endingCash, language)}
          </strong>

        </div>

        <div className="cf-metric cf-gold">

          <span>{t("Minimum weekly closing cash", "Solde hebdomadaire minimal")}</span>

          <strong className="cf-metric-number">
            {formatCash(minimumCash, language)}
          </strong>

        </div>

        <div className={`cf-metric ${
          belowThreshold > 0
            ? "cf-critical"
            : "cf-teal"
        }`}>

          <span>{t("Weeks below threshold", "Semaines sous le seuil")}</span>

          <strong className="cf-metric-number">
            {belowThreshold}
          </strong>

        </div>

      </div>

      <section className="fh-card">

        <div className="cf-section-heading">
          <div>

            <h2>{t("Cash balance projection", "Projection de trésorerie")}</h2>

            <p>{t("Next 13 weeks · M MAD", "13 prochaines semaines · M MAD")}</p>

          </div>
        </div>

        <div className="cf-chart cf-forecast-chart">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart data={rows}>

              <CartesianGrid
                vertical={false}
                stroke="var(--db-border)"
                strokeDasharray="4 4"
              />

              <XAxis
                dataKey="week"
                tickFormatter={value =>
                  `${language === "fr" ? "S" : "W"}${value}`
                }
                tick={{ fill: "var(--db-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{ fill: "var(--db-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                unit="M"
              />

              <Tooltip
  contentStyle={cashChartStyle}
  formatter={value =>
    typeof value === "number"
      ? formatCash(value, language)
      : String(value ?? "—")
  }
/>

              <ReferenceLine
                y={threshold}
                stroke="var(--db-critical)"
                strokeDasharray="5 5"
                ifOverflow="extendDomain"
                label={{
                  value: t("Threshold", "Seuil"),
                  fill: "var(--db-critical)",
                  fontSize: 11,
                }}
              />

              <Line
                type="monotone"
                dataKey="closing"
                name={t("Projected cash", "Trésorerie projetée")}
                stroke="var(--db-teal)"
                strokeWidth={3}
                strokeDasharray="6 4"
                dot={{ r: 4 }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </section>

      <section className="fh-card">

        <div className="cf-section-heading">
          <h2>{t("Weekly cash schedule", "Échéancier hebdomadaire")}</h2>
        </div>

        <div className="cf-table-wrapper">

          <table className="cf-table">

            <thead>
              <tr>
                <th>{t("Week", "Semaine")}</th>
                <th>{t("Opening", "Ouverture")}</th>
                <th>{t("Receipts", "Entrées")}</th>
                <th>{t("Payments", "Sorties")}</th>
                <th>{t("Closing", "Clôture")}</th>
              </tr>
            </thead>

            <tbody>

              {rows.map(row => (

                <tr key={row.week}>

                  <td>{row.week}</td>

                  <td>{formatCash(row.opening, language)}</td>

                  <td>{formatCash(row.receipts, language)}</td>

                  <td>{formatCash(row.payments, language)}</td>

                  <td className={
                    row.closing < threshold
                      ? "cf-table-warning"
                      : ""
                  }>
                    {formatCash(row.closing, language)}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}
