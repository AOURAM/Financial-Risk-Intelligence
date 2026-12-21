
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Cell,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";

import type {
  Language,
  DashboardMode,
} from "../../../dashboard/dashboardData";

import {
  getCashFacts,
  cashHistory,
  cashChartStyle,
  formatCash,
} from "../cashFlowData";

import type {
  CashFacts,
} from "../cashFlowData";

type Props = {
  facts: CashFacts;
  mode: DashboardMode;
  language: Language;
  year: string;
  workingCapital?: boolean;
};

// Additional illustrative comparative schedules
// used only in the detailed fictional preview.

const extendedHistoricalSchedules = {
  "2023": {
    investing: -9.4,
    financing: -5.1,
    closing: 23.6,
  },
  "2024": {
    investing: -11.8,
    financing: -5.1,
    closing: 25.9,
  },
};

const demoGrossCashFlows = {
  operatingReceipts: 42.8,
  operatingPayments: 34.6,
  investingReceipts: 2.1,
  investingPayments: 8.7,
  financingReceipts: 5.4,
  financingPayments: 4.2,
};

export default function CashFlowTrend({
  facts,
  mode,
  language,
  year,
  workingCapital = false,
}: Props) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const extended =
    mode === "full" &&
    year === "2025" &&
    facts.investingCashFlow !== undefined &&
    facts.financingCashFlow !== undefined;

  const history = mode === "full"
    ? cashHistory
        .filter(
          item => Number(item.year) <= Number(year)
        )
        .slice(-3)
        .map(item => {

          const periodFacts = getCashFacts(
            item.year,
            mode
          );

          const schedule =
            extended
              ? extendedHistoricalSchedules[
                  item.year as keyof typeof extendedHistoricalSchedules
                ]
              : undefined;

          return {
            year: `FY ${item.year}`,

            operating: item.operating,

            investing:
              item.year === year
                ? facts.investingCashFlow
                : schedule?.investing,

            financing:
              item.year === year
                ? facts.financingCashFlow
                : schedule?.financing,

            closing:
              item.year === year
                ? facts.cash
                : periodFacts.cash ??
                  schedule?.closing,
          };
        })
    : [];

  const workingCapitalData = [
    {
      name: t("Receivables", "Créances"),
      value: facts.receivablesImpact,
      color: "var(--db-critical)",
    },
    {
      name: t("Inventory", "Stocks"),
      value: facts.inventoryImpact,
      color: "var(--db-attention)",
    },
    {
      name: t("Payables", "Fournisseurs"),
      value: facts.payablesImpact,
      color: "var(--db-success)",
    },
  ];

  const completeWorkingCapital =
    workingCapitalData.every(
      item => item.value !== undefined
    );

  /* Dedicated working capital tab */

  if (workingCapital) {

    return (
      <section className="fh-card cf-original-chart">

        <h2>
          {t(
            "Working Capital Cash Impact",
            "Impact du BFR sur la trésorerie"
          )}
        </h2>

        {completeWorkingCapital ? (

          <div className="cf-chart">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <BarChart data={workingCapitalData}>

                <CartesianGrid
                  vertical={false}
                  stroke="var(--db-border)"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="name"
                  tick={{
                    fill: "var(--db-muted)",
                    fontSize: 12,
                  }}
                />

                <YAxis
                  tick={{
                    fill: "var(--db-muted)",
                    fontSize: 11,
                  }}
                  unit="M"
                />

                <ReferenceLine
                  y={0}
                  stroke="var(--db-muted)"
                />

<Tooltip
  contentStyle={cashChartStyle}
  cursor={{
    fill: "var(--db-hover)",
    opacity: 0.5,
  }}
  formatter={value =>
    typeof value === "number"
      ? formatCash(value, language)
      : String(value ?? "—")
  }
/>

                <Bar
                  dataKey="value"
                  maxBarSize={60}
                  radius={[3, 3, 0, 0]}
                >

                  {workingCapitalData.map(item => (

                    <Cell
                      key={item.name}
                      fill={item.color}
                    />

                  ))}

                </Bar>

              </BarChart>

            </ResponsiveContainer>

          </div>

        ) : (

          <div className="cf-unavailable">
            {t(
              "Additional financial records are required.",
              "Des documents financiers supplémentaires sont nécessaires."
            )}
          </div>

        )}

      </section>
    );
  }

  /* Cash flow evolution */

  return (
    <section className="fh-card cf-original-chart">

      <div className="cf-original-chart-heading">

        <h2>
          {t(
            "Cash Flow Evolution",
            "Évolution des flux de trésorerie"
          )}
        </h2>

        <p>
          {t(
            "Period flows vs. closing cash balance (M MAD)",
            "Flux périodiques et solde de clôture (M MAD)"
          )}
        </p>

      </div>

      {history.length ? (

        <>

          <div className="cf-chart-frame">

            <div className="cf-evolution-chart">

              <ResponsiveContainer
                width="100%"
                height="100%"
              >

                <ComposedChart
                  data={history}
                  barGap={3}
                  margin={{
                    top: 10,
                    right: 12,
                    left: -13,
                    bottom: 0,
                  }}
                >

                  <CartesianGrid
                    vertical={false}
                    stroke="var(--db-border)"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="year"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "var(--db-muted)",
                      fontSize: 11,
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    unit="M"
                    tick={{
                      fill: "var(--db-muted)",
                      fontSize: 11,
                    }}
                  />

                  <ReferenceLine
                    y={0}
                    stroke="var(--db-muted)"
                  />

                  <Tooltip
                    contentStyle={cashChartStyle}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: 11,
                    }}
                  />

                  <Bar
                    dataKey="operating"
                    name={t("Operating", "Exploitation")}
                    fill="var(--db-teal)"
                    maxBarSize={23}
                  />

                  <Bar
                    dataKey="investing"
                    name={t("Investing", "Investissement")}
                    fill="var(--db-plum)"
                    maxBarSize={23}
                  />

                  <Bar
                    dataKey="financing"
                    name={t("Financing", "Financement")}
                    fill="var(--db-gold)"
                    maxBarSize={23}
                  />

                  <Line
                    type="linear"
                    dataKey="closing"
                    name={t("Closing cash", "Trésorerie finale")}
                    stroke="var(--cf-blue)"
                    strokeWidth={2.5}
                    connectNulls={false}
                    dot={{
                      r: 4,
                      fill: "var(--cf-blue)",
                    }}
                    activeDot={{ r: 6 }}
                  />

                </ComposedChart>

              </ResponsiveContainer>

            </div>

          </div>

          {extended && (

            <p className="cf-demo-chart-note">
              {t(
                "Includes additional fictional comparative schedules.",
                "Inclut des échéanciers comparatifs fictifs."
              )}
            </p>

          )}

        </>

      ) : (

        <div className="cf-unavailable">

          {t(
            "Historical evidence unavailable",
            "Historique indisponible"
          )}

        </div>

      )}

    </section>
  );
}

/* =========================================
   SECONDARY ANALYTICAL ROW
   ========================================= */

export function CashFlowOverviewCharts({
  facts,
  language,
  extended,
}: {
  facts: CashFacts;
  language: Language;
  extended: boolean;
}) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const freeCashFlow =
    facts.operatingCashFlow !== undefined &&
    facts.capex !== undefined
      ? facts.operatingCashFlow - facts.capex
      : undefined;

  const conversion =
    facts.operatingCashFlow !== undefined &&
    facts.netProfit !== undefined &&
    facts.netProfit > 0
      ? facts.operatingCashFlow / facts.netProfit
      : undefined;

  const profitability = [
    {
      label: t("Operating Cash Flow", "Flux opérationnels"),
      value: facts.operatingCashFlow,
      color: "var(--db-teal)",
    },
    {
      label: t("Net Profit", "Résultat net"),
      value: facts.netProfit,
      color: "var(--cf-blue)",
    },
    {
      label: t("Capital Expenditure", "Investissements"),
      value: facts.capex,
      color: "var(--db-plum)",
    },
    {
      label: t("Free Cash Flow", "Flux disponibles"),
      value: freeCashFlow,
      color: "var(--db-success)",
    },
  ];

  const maxValue = Math.max(
    1,
    ...profitability.map(
      item => Math.abs(item.value ?? 0)
    )
  );

  const workingCapital = [
    {
      label: t("Receivables movement", "Variation des créances"),
      value: facts.receivablesImpact,
      theme: "negative",
    },
    {
      label: t("Inventory movement", "Variation des stocks"),
      value: facts.inventoryImpact,
      theme: "attention",
    },
    {
      label: t("Payables movement", "Variation des fournisseurs"),
      value: facts.payablesImpact,
      theme: "positive",
    },
  ];

  const netWorkingCapital =
    workingCapital.every(
      item => item.value !== undefined
    )
      ? workingCapital.reduce(
          (sum, item) => sum + item.value!,
          0
        )
      : undefined;

  return (
    <div className="cf-analytics-grid">

      {/* C — Cash generation vs. profitability */}

      <section className="fh-card cf-analytics-card">

        <h2>
          {t(
            "Cash Generation vs. Profitability",
            "Trésorerie et rentabilité"
          )}
        </h2>

        <p className="cf-reference-subtitle">
          {t("Conversion", "Conversion")}:{" "}
          {formatCash(conversion, language, "ratio")}

          {" · FCF: "}

          {formatCash(freeCashFlow, language)}
        </p>

        <div className="cf-reference-bars">

          {profitability.map(item => (

            <div
              className="cf-reference-bar-item"
              key={item.label}
            >

              <div className="cf-reference-bar-label">

                <span>{item.label}</span>

                <strong style={{
                  color: item.color,
                }}>
                  {formatCash(item.value, language)}
                </strong>

              </div>

              <div className="cf-reference-bar-track">

                {item.value !== undefined && (

                  <div
                    className="cf-reference-bar-fill"
                    style={{
                      backgroundColor: item.color,
                      width: `${
                        Math.abs(item.value) /
                        maxValue * 100
                      }%`,
                    }}
                  />

                )}

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* D — Sankey flow */}

      <section className="fh-card cf-analytics-card">

        <h2>
          {t(
            "Cash Inflows & Outflows",
            "Entrées et sorties"
          )}
        </h2>

        <p className="cf-reference-subtitle">

          {t(
            "Cash sources and uses · M MAD",
            "Sources et utilisations · M MAD"
          )}

        </p>

        {extended ? (

          <CashSankey
            language={language}
          />

        ) : (

          <div className="cf-mini-unavailable">

            {t(
              "Detailed cash schedules required.",
              "Échéanciers détaillés nécessaires."
            )}

          </div>

        )}

      </section>

      {/* E — Working capital movements */}

      <section className="fh-card cf-analytics-card">

        <h2>
          {t(
            "Working Capital Movement",
            "Variations du BFR"
          )}
        </h2>

        <p className="cf-reference-subtitle">

          {t(
            "Cash flow adjustments",
            "Ajustements de trésorerie"
          )}

          {" · "}

          {formatCash(netWorkingCapital, language)}

        </p>

        <div className="cf-working-capital-rows">

          {workingCapital.map(item => (

            <div
              key={item.label}
              className={`cf-wc-row cf-wc-${item.theme}`}
            >

              <span>{item.label}</span>

              <strong>

                {item.value !== undefined &&
                  item.value > 0
                  ? "+"
                  : ""}

                {formatCash(item.value, language)}

              </strong>

            </div>

          ))}

        </div>

      </section>

    </div>
  );
}

/* =========================================
   CASH FLOW SANKEY
   ========================================= */

function CashSankey({
  language,
}: {
  language: Language;
}) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const data = demoGrossCashFlows;

  const inflows =
    data.operatingReceipts +
    data.investingReceipts +
    data.financingReceipts;

  const outflows =
    data.operatingPayments +
    data.investingPayments +
    data.financingPayments;

  const draw = Math.max(0, outflows - inflows);
  const retained = Math.max(0, inflows - outflows);

  const total = Math.max(inflows, outflows, 1);
  const scale = 125 / total;

  const sources = [
    {
      label: t("Receipts", "Encaissements"),
      amount: data.operatingReceipts,
      color: "var(--db-teal)",
    },
    {
      label: t("Debt proceeds", "Nouvelles dettes"),
      amount: data.financingReceipts,
      color: "var(--cf-blue)",
    },
    ...(draw > 0
      ? [{
          label: t("Cash draw", "Trésorerie utilisée"),
          amount: draw,
          color: "var(--db-muted)",
        }]
      : []),
  ];

  const uses = [
    {
      label: t("Operating", "Exploitation"),
      amount: data.operatingPayments,
      color: "var(--db-teal)",
    },
    {
      label: t("Investing", "Investissement"),
      amount: data.investingPayments,
      color: "var(--db-plum)",
    },
    {
      label: t("Financing", "Financement"),
      amount: data.financingPayments,
      color: "var(--db-gold)",
    },
    ...(retained > 0
      ? [{
          label: t("Cash retained", "Trésorerie conservée"),
          amount: retained,
          color: "var(--db-success)",
        }]
      : []),
  ];

  function position(
    items: typeof sources,
    start: number
  ) {

    let cursor = start;
    let poolCursor = 38;

    return items.map(item => {

      const height = item.amount * scale;

      const row = {
        ...item,
        y: cursor,
        poolY: poolCursor,
        height,
      };

      cursor += height + 12;
      poolCursor += height;

      return row;
    });
  }

  const sourceNodes = position(sources, 20);
  const useNodes = position(uses, 20);

  function ribbon(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    height: number
  ) {

    const middle = (x1 + x2) / 2;

    return `
      M ${x1},${y1}
      C ${middle},${y1}
        ${middle},${y2}
        ${x2},${y2}
      L ${x2},${y2 + height}
      C ${middle},${y2 + height}
        ${middle},${y1 + height}
        ${x1},${y1 + height}
      Z
    `;
  }

  const amount = (value: number) =>
    new Intl.NumberFormat(
      language === "fr" ? "fr-FR" : "en-GB",
      {
        maximumFractionDigits: 1,
      }
    ).format(value) + "M";

  return (
    <>

      <svg
        viewBox="0 0 400 235"
        className="cf-sankey-svg"
        role="img"
        aria-label={t(
          "Cash sources and uses flow diagram",
          "Diagramme des sources et utilisations de trésorerie"
        )}
      >

        {/* Incoming cash ribbons */}

        {sourceNodes.map(node => (

          <path
            key={node.label}
            d={ribbon(
              114,
              node.y,
              194,
              node.poolY,
              node.height
            )}
            fill={node.color}
            opacity="0.24"
          />

        ))}

        {/* Outgoing cash ribbons */}

        {useNodes.map(node => (

          <path
            key={node.label}
            d={ribbon(
              204,
              node.poolY,
              286,
              node.y,
              node.height
            )}
            fill={node.color}
            opacity="0.28"
          />

        ))}

        {/* Cash pool */}

        <rect
          x="194"
          y="38"
          width="10"
          height="125"
          rx="2"
          fill="var(--cf-deep)"
          opacity="0.6"
        />

        {/* Source labels and nodes */}

        {sourceNodes.map(node => (

          <g key={node.label}>

            <rect
              x="104"
              y={node.y}
              width="10"
              height={Math.max(1, node.height)}
              rx="2"
              fill={node.color}
            />

            <text
              x="98"
              y={node.y + 3}
              textAnchor="end"
              fontSize="10"
              fill="var(--db-muted)"
            >
              {node.label}
            </text>

            <text
              x="98"
              y={node.y + 15}
              textAnchor="end"
              fontSize="11"
              fontWeight="600"
              fill="var(--db-ink)"
            >
              {amount(node.amount)}
            </text>

          </g>

        ))}

        {/* Use labels and nodes */}

        {useNodes.map(node => (

          <g key={node.label}>

            <rect
              x="286"
              y={node.y}
              width="10"
              height={Math.max(1, node.height)}
              rx="2"
              fill={node.color}
            />

            <text
              x="303"
              y={node.y + 3}
              fontSize="10"
              fill="var(--db-muted)"
            >
              {node.label}
            </text>

            <text
              x="303"
              y={node.y + 15}
              fontSize="11"
              fontWeight="600"
              fill="var(--db-ink)"
            >
              {amount(node.amount)}
            </text>

          </g>

        ))}

        <text
          x="199"
          y="195"
          textAnchor="middle"
          fontSize="10"
          fill="var(--db-muted)"
        >
          {t("Pooled cash", "Trésorerie globale")}
        </text>

      </svg>

      <div className="cf-sankey-total">

        <span>
          {t("Net cash movement", "Variation nette")}
        </span>

        <strong>
          {formatCash(
            inflows - outflows,
            language
          )}
        </strong>

      </div>

    </>
  );
}
