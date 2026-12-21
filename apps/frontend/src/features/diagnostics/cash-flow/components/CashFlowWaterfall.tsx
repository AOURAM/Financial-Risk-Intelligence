
import { FileText } from "lucide-react";

import type {
  Language,
} from "../../../dashboard/dashboardData";

import {
  formatCash,
} from "../cashFlowData";

import type {
  CashFacts,
} from "../cashFlowData";

export default function CashFlowWaterfall({
  facts,
  language,
}: {
  facts: CashFacts;
  language: Language;
}) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const complete = [
    facts.openingCash,
    facts.operatingCashFlow,
    facts.investingCashFlow,
    facts.financingCashFlow,
    facts.otherCashFlow,
    facts.cash,
  ].every(
    value =>
      typeof value === "number" &&
      Number.isFinite(value)
  );

  if (!complete) {
    return (
      <section className="fh-card cf-original-chart">

        <h2>
          {t("Cash Flow Waterfall", "Cascade de trésorerie")}
        </h2>

        <div className="cf-unavailable">
          <FileText size={28} />

          <strong>
            {t(
              "Reconciliation unavailable",
              "Rapprochement indisponible"
            )}
          </strong>

          <p>
            {t(
              "Complete cash flow information is required.",
              "Les informations complètes de trésorerie sont nécessaires."
            )}
          </p>
        </div>

      </section>
    );
  }

  const opening = facts.openingCash!;
  const operating = facts.operatingCashFlow!;
  const investing = facts.investingCashFlow!;
  const financing = facts.financingCashFlow!;
  const other = facts.otherCashFlow!;
  const closing = facts.cash!;

  const afterOperating = opening + operating;

  const afterInvesting =
    afterOperating + investing;

  const afterFinancing =
    afterInvesting + financing;

  const calculatedClosing =
    afterFinancing + other;

  const residual =
    closing - calculatedClosing;

  const rows = [
    {
      label: t("Opening", "Ouverture"),
      start: 0,
      end: opening,
      value: opening,
      color: "var(--cf-deep)",
    },
    {
      label: t("Operating", "Exploitation"),
      start: opening,
      end: afterOperating,
      value: operating,
      color: "var(--db-teal)",
    },
    {
      label: t("Investing", "Investissement"),
      start: afterOperating,
      end: afterInvesting,
      value: investing,
      color: "var(--db-plum)",
    },
    {
      label: t("Financing", "Financement"),
      start: afterInvesting,
      end: afterFinancing,
      value: financing,
      color: "var(--db-gold)",
    },
    {
      label: t("Other / FX", "Autres / Change"),
      start: afterFinancing,
      end: calculatedClosing,
      value: other,
      color: "var(--cf-blue)",
    },
    {
      label: t("Closing", "Clôture"),
      start: 0,
      end: closing,
      value: closing,
      color: "var(--cf-deep)",
    },
  ];

  const minimum = Math.min(
    0,
    ...rows.flatMap(row => [row.start, row.end])
  );

  const maximum = Math.max(
    1,
    ...rows.flatMap(row => [row.start, row.end])
  );

  const upper = Math.ceil(maximum / 10) * 10;
  const lower = Math.floor(minimum / 10) * 10;

  const range = upper - lower;

  const top = 30;
  const bottom = 210;

  const y = (value: number) =>
    bottom -
    ((value - lower) / range) *
      (bottom - top);

  const barWidth = 58;
  const step = 94;

  const ticks = [
    lower,
    lower + range / 2,
    upper,
  ];

  const number = (value: number) =>
    new Intl.NumberFormat(
      language === "fr" ? "fr-FR" : "en-GB",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    ).format(value);

  return (
    <section className="fh-card cf-original-chart">

      <div className="cf-original-chart-heading">

        <h2>
          {t(
            "Cash Flow Waterfall",
            "Cascade de trésorerie"
          )}
        </h2>

        <p>
          {formatCash(opening, language)}
          {" → "}
          {formatCash(closing, language)}
        </p>

      </div>

      <div className="cf-chart-frame">

        <svg
          viewBox="0 0 620 250"
          role="img"
          aria-label={t(
            "Cash flow reconciliation waterfall",
            "Cascade de rapprochement de trésorerie"
          )}
          className="cf-waterfall-svg"
        >

          {ticks.map(tick => (

            <g key={tick}>

              <line
                x1="43"
                x2="605"
                y1={y(tick)}
                y2={y(tick)}
                stroke="var(--db-border)"
                strokeDasharray="4 4"
              />

              <text
                x="5"
                y={y(tick) + 4}
                fontSize="11"
                fill="var(--db-muted)"
              >
                {number(tick)}M
              </text>

            </g>
          ))}

          {rows.map((row, index) => {

            const x = 52 + index * step;

            const barTop = y(
              Math.max(row.start, row.end)
            );

            const barHeight = Math.abs(
              y(row.start) - y(row.end)
            );

            const isMovement =
              index > 0 &&
              index < rows.length - 1;

            const labelValue =
              isMovement && row.value > 0
                ? `+${number(row.value)}M`
                : `${number(row.value)}M`;

            return (
              <g key={row.label}>

                <rect
                  x={x}
                  y={barTop}
                  width={barWidth}
                  height={Math.max(1, barHeight)}
                  fill={row.color}
                  rx="3"
                />

                <text
                  x={x + barWidth / 2}
                  y={barTop - 9}
                  textAnchor="middle"
                  fill="var(--db-ink)"
                  fontSize="12"
                  fontWeight="600"
                >
                  {labelValue}
                </text>

                <text
                  x={x + barWidth / 2}
                  y="235"
                  textAnchor="middle"
                  fill="var(--db-muted)"
                  fontSize="11"
                >
                  {row.label}
                </text>

                {index < rows.length - 1 && (

                  <line
                    x1={x + barWidth}
                    x2={x + step}
                    y1={y(row.end)}
                    y2={y(row.end)}
                    stroke="var(--db-muted)"
                    strokeDasharray="3 3"
                  />

                )}

                <title>
                  {row.label}:{" "}
                  {formatCash(row.value, language)}
                </title>

              </g>
            );
          })}

        </svg>

      </div>

      <div className="cf-reference-legend">

        {rows
          .filter((_, index) => index < 4)
          .map(row => (

            <span key={row.label}>

              <i style={{ background: row.color }} />

              {row.label}

            </span>

          ))}

      </div>

      {Math.abs(residual) > 0.000001 && (

        <p className="cf-reconciliation-warning">
          {t(
            "Unexplained reconciliation difference:",
            "Écart inexpliqué de rapprochement :"
          )}
          {" "}
          {formatCash(residual, language)}
        </p>

      )}

    </section>
  );
}
