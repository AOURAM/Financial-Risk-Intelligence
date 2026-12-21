
import { ArrowRight, FileText } from "lucide-react";
import { Link } from "react-router-dom";

import type {
  Language,
} from "../../../dashboard/dashboardData";

import {
  cashIndicators,
  evaluateCashIndicator,
  formatCash,
} from "../cashFlowData";

import type {
  CashFacts,
} from "../cashFlowData";

type Props = {
  language: Language;
  facts: CashFacts;
  year: string;
  documentsPath: string;
  onReview: () => void;
};

export default function CashFlowSummary({
  language,
  facts,
  year,
  documentsPath,
  onReview,
}: Props) {

  const t = (en: string, fr: string) =>
    language === "fr" ? fr : en;

  const available = cashIndicators.filter(
    indicator =>
      evaluateCashIndicator(indicator, facts) !== null
  ).length;

  const coverage =
    available / cashIndicators.length * 100;

  const movement =
    facts.cash !== undefined &&
    facts.openingCash !== undefined
      ? facts.cash - facts.openingCash
      : null;

  const hasOperating =
    facts.operatingCashFlow !== undefined;

  const title = !hasOperating
    ? t(
        "Cash flow analysis is awaiting evidence.",
        "L'analyse des flux est en attente de justificatifs."
      )
    : movement !== null &&
      movement < 0 &&
      facts.operatingCashFlow! > 0
      ? t(
          "Operations generate cash, but the cash balance declined.",
          "L'activité génère des liquidités, mais la trésorerie a diminué."
        )
      : t(
          "Review the company's cash generation and movements.",
          "Examinez la génération et les mouvements de trésorerie."
        );

  return (
    <section className="fh-executive cf-summary">

      <div className="fh-executive-main">

        <div className="fh-executive-copy">

          <div className="fh-eyebrow">
            {t("Cash flow intelligence", "Analyse des flux")}
            {" · "}
            FY {year}
          </div>

          <h2>{title}</h2>

          <p>
            {hasOperating
              ? t(
                  "Understand how operations, investments and financing influence liquidity. Review the supporting records before drawing conclusions.",
                  "Comprenez l'effet de l'exploitation, des investissements et du financement sur la liquidité."
                )
              : t(
                  "Upload the cash flow statement and supporting financial records to enable supported indicators.",
                  "Importez le tableau des flux et les documents nécessaires pour activer les indicateurs."
                )}
          </p>

          <div className="cf-summary-actions">

            <button
              type="button"
              className="cf-primary"
              onClick={onReview}
            >
              {t("Review cash movements", "Examiner les flux")}
              <ArrowRight size={16} />
            </button>

            <Link
              to={documentsPath}
              className="cf-summary-link"
            >
              <FileText size={16} />
              {t("Manage documents", "Gérer les documents")}
            </Link>

          </div>

        </div>

        <div className="fh-executive-coverage">

          <span>
            {t("Indicator coverage", "Couverture des indicateurs")}
          </span>

          <div className="fh-coverage-value">
            {available}
            <small> / {cashIndicators.length}</small>
          </div>

          <div className="fh-coverage-track">
            <div style={{ width: `${coverage}%` }} />
          </div>

          <span>
            {t(
              "Calculable from available inputs",
              "Calculables avec les données disponibles"
            )}
          </span>

        </div>

      </div>

      <div className="cf-summary-bottom">

        <div>
          <span>{t("Opening cash", "Trésorerie initiale")}</span>
          <strong>{formatCash(facts.openingCash, language)}</strong>
        </div>

        <div>
          <span>{t("Closing cash", "Trésorerie finale")}</span>
          <strong>{formatCash(facts.cash, language)}</strong>
        </div>

        <div>
          <span>{t("Net cash movement", "Variation nette")}</span>
          <strong className={movement !== null && movement < 0
            ? "cf-negative"
            : ""}>
            {formatCash(movement, language)}
          </strong>
        </div>

      </div>

    </section>
  );
}
