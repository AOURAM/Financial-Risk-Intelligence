import type {
  Language,
  Bilingual,
  IndicatorGroup,
} from "./bankruptcy-risk.types";

export const tr = (
  en: string,
  fr: string
): Bilingual => ({
  en,
  fr,
});

export function translate(
  language: Language,
  en: string,
  fr: string
) {
  return language === "fr" ? fr : en;
}

export const groupLabels: Record<
  IndicatorGroup,
  Bilingual
> = {
  liquidity: tr("Liquidity", "Liquidité"),

  solvency: tr("Solvency", "Solvabilité"),

  profitability: tr(
    "Profitability",
    "Rentabilité"
  ),

  "cash-flow": tr(
    "Cash flow",
    "Trésorerie"
  ),

  structure: tr(
    "Financial structure",
    "Structure financière"
  ),
};