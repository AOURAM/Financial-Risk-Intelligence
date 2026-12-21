import {
  AlertTriangle,
  CircleCheck,
  Clock,
  FileText,
  HelpCircle,
} from "lucide-react";

import { translate } from "../bankruptcy-risk.i18n";

import type {
  BankruptcyProps,
} from "../bankruptcy-risk.types";

export default function EarlyWarningSignals({
  language,
  facts,
}: BankruptcyProps) {

  const t = (en: string, fr: string) =>
    translate(language, en, fr);

  const cashDecline =
    facts.cash !== undefined &&
    facts.previousCash !== undefined &&
    facts.cash < facts.previousCash;

  const positiveOCF =
    facts.operatingCashFlow !== undefined &&
    facts.operatingCashFlow > 0;

  const items = [

    ...(cashDecline ? [{
      title: t(
        "Cash balance decline",
        "Baisse de trésorerie"
      ),
      description: t(
        "Review the movement and its supporting records.",
        "Examinez la variation et les justificatifs."
      ),
      status: t("Review", "À examiner"),
      Icon: AlertTriangle,
      color: "warning",
    }] : []),

    ...(positiveOCF ? [{
      title: t(
        "Positive operating cash flow",
        "Flux opérationnels positifs"
      ),
      description: t(
        "Operating cash flow is positive in the supplied data.",
        "Les flux opérationnels sont positifs dans les données fournies."
      ),
      status: t("Available", "Disponible"),
      Icon: CircleCheck,
      color: "success",
    }] : []),

    {
      title: t(
        "Debt maturity schedule",
        "Échéancier des dettes"
      ),
      description: t(
        "Detailed repayment obligations are required.",
        "Les obligations détaillées de remboursement sont requises."
      ),
      status: t("Evidence required", "Justificatifs requis"),
      Icon: FileText,
      color: "neutral",
    },

    {
      title: t(
        "Going-concern disclosures",
        "Continuité d'exploitation"
      ),
      description: t(
        "Supporting disclosures have not been verified.",
        "Les informations justificatives n'ont pas été vérifiées."
      ),
      status: t("Not verified", "Non vérifié"),
      Icon: HelpCircle,
      color: "neutral",
    },

    {
      title: t(
        "Legal insolvency records",
        "Registres d'insolvabilité"
      ),
      description: t(
        "Legal registry evidence has not been checked.",
        "Les registres juridiques n'ont pas été consultés."
      ),
      status: t("Not checked", "Non consulté"),
      Icon: Clock,
      color: "neutral",
    },
  ];

  return (
    <section className="br-card">

      <h2>
        {t("Early warning signals", "Signaux d'alerte")}
      </h2>

      <p>
        {t(
          "Observations requiring financial review",
          "Observations nécessitant un examen financier"
        )}
      </p>

      <div className="br-warning-list">

        {items.map(item => (

          <div
            className="br-warning-row"
            key={item.title}
          >

            <item.Icon
              size={19}
              className={`br-icon-${item.color}`}
            />

            <div>

              <strong>{item.title}</strong>

              <p>{item.description}</p>

            </div>

            <span
              className={`br-status br-status-${item.color}`}
            >
              {item.status}
            </span>

          </div>

        ))}

      </div>

      <p className="br-footnote">

        {t(
          "Financial distress observations do not establish legal insolvency or bankruptcy.",
          "Les signes de difficulté financière n'établissent pas une insolvabilité ou une faillite juridique."
        )}

      </p>

    </section>
  );
}