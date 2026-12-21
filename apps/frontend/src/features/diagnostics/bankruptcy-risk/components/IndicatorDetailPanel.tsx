import {
  fieldLabels,
  formatBankruptcy,
} from "../bankruptcy-risk.data";

import { translate } from "../bankruptcy-risk.i18n";

import type {
  BankruptcyProps,
  BankruptcyIndicator,
} from "../bankruptcy-risk.types";

type Props = BankruptcyProps & {
  indicator: BankruptcyIndicator;
};

export default function IndicatorDetailPanel({
  language,
  facts,
  indicator,
}: Props) {

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const result = indicator.calculate(facts);

  return (
    <div className="br-calculation">

      <p>
        {indicator.explanation[language]}
      </p>

      <div className="br-formula">

        <small>{t("Formula", "Formule")}</small>

        <strong>
          {indicator.formula[language]}
        </strong>

      </div>

      {indicator.fields.map(field => (
        <div className="br-detail-row" key={field}>

          <span>{fieldLabels[field][language]}</span>

          <strong>
            {formatBankruptcy(
              facts[field],
              language
            )}
          </strong>

        </div>
      ))}

      <div className="br-detail-row br-result">

        <span>{t("Result", "Résultat")}</span>

        <strong>
          {formatBankruptcy(
            result,
            language,
            indicator.unit
          )}
        </strong>

      </div>

      <div className="br-source">

        <strong>
          {t("Required source", "Source requise")}
        </strong>

        <p>{indicator.source[language]}</p>

      </div>

      <p className="br-muted">

        {result === null
          ? t(
              "Required inputs are missing or unsuitable for this calculation.",
              "Les données requises sont manquantes ou inadaptées au calcul."
            )
          : t(
              "This indicator alone does not establish bankruptcy risk.",
              "Cet indicateur seul ne permet pas d'établir un risque de faillite."
            )}

      </p>

    </div>
  );
}