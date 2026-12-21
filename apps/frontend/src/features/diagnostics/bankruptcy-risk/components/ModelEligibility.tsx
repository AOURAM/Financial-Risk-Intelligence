import { useState } from "react";
import { ChevronDown } from "lucide-react";

import {
  bankruptcyModels,
} from "../bankruptcy-risk.data";

import { translate } from "../bankruptcy-risk.i18n";

import type {
  Language,
  DashboardMode,
} from "../bankruptcy-risk.types";

export default function ModelEligibility({
  language,
  mode,
}: {
  language: Language;
  mode: DashboardMode;
}) {

  const [selected, setSelected] =
    useState<string | null>(null);

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  return (
    <section className="br-card">

      <h2>
        {t(
          "Bankruptcy model eligibility",
          "Admissibilité des modèles de faillite"
        )}
      </h2>

      <p>
        {t(
          "Candidate methodologies — not activated or validated prediction models.",
          "Méthodologies candidates — modèles prédictifs non activés ni validés."
        )}
      </p>

      <div className="br-model-grid">

        {bankruptcyModels.map(model => {

          const open = selected === model.id;

          return (
            <article
              className="br-model"
              key={model.id}
            >

              <div className="br-model-header">

                <h3>{model.name}</h3>

                <span className="br-status br-status-neutral">

                  {t("Not evaluated", "Non évalué")}

                </span>

              </div>

              <div className="br-model-section">

                <small>
                  {t("Required inputs", "Données requises")}
                </small>

                <p>{model.inputs[language]}</p>

              </div>

              <div className="br-model-section">

                <small>
                  {t("Evidence outstanding", "Justificatifs manquants")}
                </small>

                <p>

                  {mode === "full"
                    ? model.missing[language]
                    : t(
                        "Required model evidence has not been established.",
                        "Les justificatifs requis n'ont pas été établis."
                      )}

                </p>

              </div>

              <button
                className="br-text-button"
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setSelected(open ? null : model.id)
                }
              >

                {t("Eligibility details", "Détails d'admissibilité")}

                <ChevronDown
                  size={15}
                  className={open ? "br-rotated" : ""}
                />

              </button>

              {open && (

                <div className="br-model-limit">

                  <strong>
                    {t(
                      "Applicability constraints",
                      "Contraintes d'applicabilité"
                    )}
                  </strong>

                  <p>{model.limitations[language]}</p>

                  <p>
                    {t(
                      "No model score can be produced until eligibility and validation are established.",
                      "Aucun score ne peut être produit avant validation de l'admissibilité."
                    )}
                  </p>

                </div>

              )}

            </article>
          );
        })}

      </div>

    </section>
  );
}