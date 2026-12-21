
import type {
  Language,
} from "../../../dashboard/dashboardData";

import {
  formatCash,
  cashFieldLabels,
} from "../cashFlowData";

import type {
  CashFacts,
  CashField,
} from "../cashFlowData";

type Props = {
  facts: CashFacts;
  previousFacts: CashFacts;
  year: string;
  language: Language;
};

export default function CashFlowStatement({
  facts,
  previousFacts,
  year,
  language,
}: Props) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const groups: {
    title: string;
    fields: CashField[];
  }[] = [
    {
      title: t(
        "Operating activities",
        "Activités opérationnelles"
      ),
      fields: [
        "netProfit",
        "nonCashAdjustments",
        "receivablesImpact",
        "inventoryImpact",
        "payablesImpact",
        "operatingCashFlow",
      ],
    },
    {
      title: t(
        "Investing activities",
        "Activités d'investissement"
      ),
      fields: [
        "capex",
        "investingCashFlow",
      ],
    },
    {
      title: t(
        "Financing activities",
        "Activités de financement"
      ),
      fields: [
        "debtPayments",
        "financingCashFlow",
        "otherCashFlow",
      ],
    },
    {
      title: t(
        "Cash reconciliation",
        "Rapprochement de trésorerie"
      ),
      fields: [
        "openingCash",
        "cash",
      ],
    },
  ];

  const required = [
    facts.openingCash,
    facts.operatingCashFlow,
    facts.investingCashFlow,
    facts.financingCashFlow,
    facts.otherCashFlow,
    facts.cash,
  ];

  const complete = required.every(
    value => typeof value === "number"
  );

  const difference = complete
    ? facts.cash! -
      (
        facts.openingCash! +
        facts.operatingCashFlow! +
        facts.investingCashFlow! +
        facts.financingCashFlow! +
        facts.otherCashFlow!
      )
    : null;

  function getValue(
    source: CashFacts,
    field: CashField
  ) {
    const value = source[field];

    if (
      value !== undefined &&
      (field === "capex" || field === "debtPayments")
    ) {
      return -value;
    }

    return value;
  }

  return (
    <section className="fh-card">

      <div className="cf-section-heading">
        <div>
          <h2>
            {t("Cash flow statement", "Tableau des flux de trésorerie")}
          </h2>

          <p>
            {t(
              "Reported cash movements by activity.",
              "Mouvements de trésorerie par activité."
            )}
          </p>
        </div>

        <span className="cf-small-label">M MAD</span>

      </div>

      <div className="cf-table-wrapper">

        <table className="cf-table">

          <thead>
            <tr>
              <th>{t("Financial item", "Poste financier")}</th>
              <th>FY {Number(year) - 1}</th>
              <th>FY {year}</th>
            </tr>
          </thead>

          <tbody>

            {groups.map(group => (

              <GroupRows
                key={group.title}
                title={group.title}
                fields={group.fields}
                facts={facts}
                previousFacts={previousFacts}
                language={language}
                getValue={getValue}
              />

            ))}

          </tbody>

        </table>

      </div>

      <div className="cf-reconciliation">

        <span>
          {t(
            "Cash reconciliation difference",
            "Écart de rapprochement"
          )}
        </span>

        <strong>
          {formatCash(difference, language)}
        </strong>

        <p>
          {difference === null
            ? t(
                "Additional evidence is required.",
                "Des justificatifs supplémentaires sont requis."
              )
            : Math.abs(difference) < 0.000001
              ? t(
                  "The supplied demonstration figures reconcile.",
                  "Les chiffres fictifs fournis se rapprochent."
                )
              : t(
                  "An unexplained cash difference requires review.",
                  "Un écart de trésorerie inexpliqué nécessite une revue."
                )}
        </p>

      </div>

    </section>
  );
}

function GroupRows({
  title,
  fields,
  facts,
  previousFacts,
  language,
  getValue,
}: {
  title: string;
  fields: CashField[];
  facts: CashFacts;
  previousFacts: CashFacts;
  language: Language;
  getValue: (
    source: CashFacts,
    field: CashField
  ) => number | undefined;
}) {

  return (
    <>
      <tr className="cf-table-group">
        <td colSpan={3}>{title}</td>
      </tr>

      {fields.map(field => (

        <tr key={field}>

          <td>{cashFieldLabels[field][language]}</td>

          <td>
            {formatCash(
              getValue(previousFacts, field),
              language
            )}
          </td>

          <td>
            {formatCash(
              getValue(facts, field),
              language
            )}
          </td>

        </tr>

      ))}
    </>
  );
}
