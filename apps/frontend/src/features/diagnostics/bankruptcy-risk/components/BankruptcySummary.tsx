import {
  ArrowRight,
  ShieldCheck,
  FileCheck,
} from "lucide-react";

import {
  bankruptcyIndicators,
} from "../bankruptcy-risk.data";

import {
  translate,
} from "../bankruptcy-risk.i18n";

import type {
  BankruptcyProps,
} from "../bankruptcy-risk.types";

type Props = BankruptcyProps & {
  onReviewEvidence: () => void;
  onExploreIndicators: () => void;
};

export default function BankruptcySummary({
  facts,
  language,
  onReviewEvidence,
  onExploreIndicators,
}: Props) {

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const available = bankruptcyIndicators.filter(
    indicator => indicator.calculate(facts) !== null
  ).length;

  return (
    <section className="br-summary">

      <div className="br-summary-main">

        <div>

          <h2>

            {t(
              "Financial resilience assessment",
              "Évaluation de la résilience financière"
            )}

          </h2>

          <p>

            {t(
              "Identify financial distress indicators and review the evidence required for bankruptcy risk modelling.",
              "Identifiez les signes de difficulté financière et examinez les justificatifs nécessaires à la modélisation du risque de faillite."
            )}

          </p>

          <div className="br-summary-actions">

            <button
              type="button"
              className="br-primary"
              onClick={onReviewEvidence}
            >

              <FileCheck size={16} />

              {t(
                "Review evidence",
                "Examiner les justificatifs"
              )}

            </button>

            <button
              type="button"
              className="br-secondary"
              onClick={onExploreIndicators}
            >

              {t(
                "Explore indicators",
                "Explorer les indicateurs"
              )}

              <ArrowRight size={16} />

            </button>

          </div>

        </div>

        <ShieldCheck
          className="br-summary-icon"
          size={86}
          strokeWidth={0.9}
        />

      </div>

      <div className="br-summary-status">

        <div>

          <span>
            {t(
              "Distress indicators",
              "Indicateurs de difficulté"
            )}
          </span>

          <strong>
            {available}/{bankruptcyIndicators.length}
          </strong>

        </div>

        <div>

          <span>
            {t(
              "Bankruptcy prediction",
              "Prévision de faillite"
            )}
          </span>

          <strong>
            {t("Unavailable", "Indisponible")}
          </strong>

        </div>

        <div>

          <span>
            {t(
              "Model eligibility",
              "Admissibilité du modèle"
            )}
          </span>

          <strong>
            {t("Not established", "Non établie")}
          </strong>

        </div>

        <div>

          <span>
            {t(
              "Evidence status",
              "État des justificatifs"
            )}
          </span>

          <strong>

            {available
              ? t("Incomplete", "Incomplet")
              : t("Insufficient", "Insuffisant")}

          </strong>

        </div>

      </div>

      <div className="br-summary-note">

        {t(
          "Available financial indicators do not constitute a prediction of bankruptcy.",
          "Les indicateurs financiers disponibles ne constituent pas une prévision de faillite."
        )}

      </div>

    </section>
  );

}