import { useState, Fragment } from "react";
import { ChevronDown, Search } from "lucide-react";

import {
  bankruptcyIndicators,
  formatBankruptcy,
} from "../bankruptcy-risk.data";

import {
  translate,
  groupLabels,
} from "../bankruptcy-risk.i18n";

import type {
  BankruptcyProps,
  IndicatorGroup,
} from "../bankruptcy-risk.types";

import IndicatorDetailPanel from "./IndicatorDetailPanel";

export default function BankruptcyIndicators({
  language,
  facts,
}: BankruptcyProps) {

  const [group, setGroup] =
    useState<IndicatorGroup | "all">("all");

  const [query, setQuery] = useState("");

  const [selected, setSelected] =
    useState<string | null>(null);

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const groups = Object.keys(
    groupLabels
  ) as IndicatorGroup[];

  const indicators = bankruptcyIndicators.filter(item => {

    return (
      (group === "all" || item.group === group) &&
      item.label[language]
        .toLowerCase()
        .includes(query.toLowerCase().trim())
    );

  });

  return (
    <section className="br-card">

      <h2>
        {t(
          "Detailed financial indicators",
          "Indicateurs financiers détaillés"
        )}
      </h2>

      <p>
        {t(
          "Select an indicator to inspect its calculation.",
          "Sélectionnez un indicateur pour examiner son calcul."
        )}
      </p>

      <div className="br-table-controls">

        <div className="br-search">

          <Search size={16} />

          <input
            aria-label={t("Search indicators", "Rechercher un indicateur")}
            placeholder={t("Search indicators", "Rechercher un indicateur")}
            value={query}
            onChange={event => setQuery(event.target.value)}
          />

        </div>

        <select
          aria-label={t("Indicator group", "Groupe d'indicateurs")}
          value={group}
          onChange={event => {
            setGroup(
              event.target.value as IndicatorGroup | "all"
            );
            setSelected(null);
          }}
        >

          <option value="all">
            {t("All groups", "Tous les groupes")}
          </option>

          {groups.map(item => (
            <option value={item} key={item}>
              {groupLabels[item][language]}
            </option>
          ))}

        </select>

      </div>

      <div className="br-table-wrapper">

        <table className="br-table">

          <thead>
            <tr>
              <th>{t("Indicator", "Indicateur")}</th>
              <th>{t("Value", "Valeur")}</th>
              <th>{t("Evidence status", "Justificatifs")}</th>
              <th>{t("Calculation", "Calcul")}</th>
            </tr>
          </thead>

          <tbody>

            {indicators.map(indicator => {

              const value = indicator.calculate(facts);

              const open = selected === indicator.id;

              return (
                <Fragment key={indicator.id}>

                  <tr>

                    <td>

                      <strong>
                        {indicator.label[language]}
                      </strong>

                      <small>
                        {groupLabels[indicator.group][language]}
                      </small>

                    </td>

                    <td>
                      {formatBankruptcy(
                        value,
                        language,
                        indicator.unit
                      )}
                    </td>

                    <td>

                      <span
                        className={`br-status ${
                          value === null
                            ? "br-status-neutral"
                            : "br-status-success"
                        }`}
                      >

                        {value === null
                          ? t("Required", "Requis")
                          : t("Calculable", "Calculable")}

                      </span>

                    </td>

                    <td>

                      <button
                        className="br-text-button"
                        aria-expanded={open}
                        onClick={() =>
                          setSelected(open ? null : indicator.id)
                        }
                      >

                        {t("View", "Voir")}

                        <ChevronDown
                          size={15}
                          className={open ? "br-rotated" : ""}
                        />

                      </button>

                    </td>

                  </tr>

                  {open && (
                    <tr>
                      <td colSpan={4} className="br-table-detail">

                        <IndicatorDetailPanel
                          language={language}
                          facts={facts}
                          indicator={indicator}
                        />

                      </td>
                    </tr>
                  )}

                </Fragment>
              );
            })}

            {indicators.length === 0 && (
              <tr>
                <td colSpan={4}>
                  {t("No indicators found.", "Aucun indicateur trouvé.")}
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </section>
  );
}