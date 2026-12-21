import { Link } from "react-router-dom";

import {
  ArrowRight,
  CircleCheck,
  FileText,
} from "lucide-react";

import { translate } from "../bankruptcy-risk.i18n";

import type {
  Language,
  DashboardMode,
} from "../bankruptcy-risk.types";

type Props = {
  language: Language;
  mode: DashboardMode;
  documentsPath: string;
};

export default function EvidenceReadiness({
  language,
  mode,
  documentsPath,
}: Props) {

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const documents = [
    {
      label: t("Balance sheet", "Bilan"),
      available: mode === "full",
    },
    {
      label: t("Income statement", "Compte de résultat"),
      available: mode !== "empty",
    },
    {
      label: t("Cash flow statement", "Tableau des flux"),
      available: mode === "full",
    },
    {
      label: t("Retained earnings information", "Résultats non distribués"),
      available: false,
    },
    {
      label: t("EBIT information", "Informations EBIT"),
      available: false,
    },
    {
      label: t("Debt maturity schedules", "Échéanciers des dettes"),
      available: false,
    },
    {
      label: t("Financial statement notes", "Annexes financières"),
      available: false,
    },
    {
      label: t("Going-concern disclosures", "Continuité d'exploitation"),
      available: false,
    },
  ];

  return (
    <section
      className="br-card"
      id="br-evidence"
    >

      <div className="br-section-header">

        <div>

          <h2>
            {t(
              "Data quality & document readiness",
              "Qualité des données et justificatifs"
            )}
          </h2>

          <p>
            {t(
              "Evidence required for financial distress assessment.",
              "Justificatifs requis pour l'évaluation des difficultés financières."
            )}
          </p>

        </div>

        <Link
          className="br-outline-button"
          to={documentsPath}
        >

          {t("Manage documents", "Gérer les documents")}
          <ArrowRight size={16} />

        </Link>

      </div>

      <div className="br-evidence-grid">

        {documents.map(document => (

          <div
            className="br-evidence-item"
            key={document.label}
          >

            {document.available ? (

              <CircleCheck
                size={18}
                className="br-icon-success"
              />

            ) : (

              <FileText
                size={18}
                className="br-icon-neutral"
              />

            )}

            <span>{document.label}</span>

            <small
              className={`br-status ${
                document.available
                  ? "br-status-success"
                  : "br-status-neutral"
              }`}
            >

              {document.available
                ? t("Demo available", "Démo disponible")
                : t(
                    "Evidence required",
                    "Justificatifs requis"
                  )}

            </small>

          </div>

        ))}

      </div>

      <p className="br-footnote">

        {t(
          "Model-based bankruptcy prediction requires verified documents and validated methodology.",
          "La prédiction de faillite nécessite des documents vérifiés et une méthodologie validée."
        )}

      </p>

    </section>
  );
}