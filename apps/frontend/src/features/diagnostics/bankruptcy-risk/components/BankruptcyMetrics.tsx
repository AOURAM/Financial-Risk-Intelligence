import { useState, useId } from "react";
import { ChevronDown, Info } from "lucide-react";

import {
  bankruptcyIndicators,
  formatBankruptcy,
} from "../bankruptcy-risk.data";

import type {
  BankruptcyProps,
} from "../bankruptcy-risk.types";

import { translate } from "../bankruptcy-risk.i18n";

import IndicatorDetailPanel from "./IndicatorDetailPanel";

export default function BankruptcyMetrics({
  facts,
  language,
}: BankruptcyProps) {

  const [selected, setSelected] =
    useState<string | null>(null);

  const detailId = useId();

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  return (
    <section
      className="br-metrics"
      id="br-metrics"
    >

      {bankruptcyIndicators.slice(0, 6).map(indicator => {

        const open = selected === indicator.id;

        const result = indicator.calculate(facts);

        return (
          <article
            key={indicator.id}
            className={`br-metric br-${indicator.color}`}
          >

            <button
              type="button"
              className="br-metric-button"
              aria-expanded={open}
              aria-controls={
                open ? detailId : undefined
              }
              onClick={() =>
                setSelected(open ? null : indicator.id)
              }
            >

              <div className="br-metric-title">

                <span className="br-metric-accent" />

                <span>
                  {indicator.label[language]}
                </span>

                <ChevronDown
                  size={16}
                  className={open ? "br-rotated" : ""}
                />

              </div>

              <strong className="br-metric-value">

                {formatBankruptcy(
                  result,
                  language,
                  indicator.unit
                )}

              </strong>

              <div className="br-metric-footer">

                <span>
                  {result === null
                    ? t("Evidence required", "Justificatifs requis")
                    : t("View calculation", "Voir le calcul")}
                </span>

                <Info size={15} />

              </div>

            </button>

            {open && (

              <div id={detailId}>

                <IndicatorDetailPanel
                  indicator={indicator}
                  facts={facts}
                  language={language}
                />

              </div>

            )}

          </article>
        );
      })}

    </section>
  );
}