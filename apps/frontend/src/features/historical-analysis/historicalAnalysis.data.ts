import { performance } from "../dashboard/dashboardData";
import { getFacts } from "../diagnostics/financial-health/financialHealthData";
import { getCashFacts } from "../diagnostics/cash-flow/cashFlowData";
import type { HistoryMode, HistoryRow, MetricDefinition, MetricKey, Unit } from "./historicalAnalysis.types";

const m = (key: MetricKey, en: string, fr: string, unit: Unit = "money"): MetricDefinition => ({ key, en, fr, unit });
export const performanceMetrics = [
  m("revenue","Revenue","Chiffre d'affaires"), m("expenses","Operating expenses","Charges d'exploitation"),
  m("grossProfit","Gross profit","Marge brute"), m("operatingProfit","Operating profit","Résultat opérationnel"),
  m("netProfit","Net profit","Résultat net"), m("operatingCashFlow","Operating cash flow","Flux opérationnels")
];
export const positionMetrics = [
  m("assets","Total assets","Total actif"), m("liabilities","Total liabilities","Total passif hors capitaux propres"),
  m("equity","Equity","Capitaux propres"), m("cash","Cash balance","Trésorerie"),
  m("workingCapital","Net working capital","Fonds de roulement net"), m("debt","Financial debt","Dette financière")
];
export const ratioMetrics = [
  m("currentRatio","Current ratio","Liquidité générale","ratio"), m("debtEquity","Debt-to-equity","Dette / capitaux propres","ratio"),
  m("netMargin","Net profit margin","Marge nette","percent"), m("cashMargin","Operating cash flow margin","Marge de flux opérationnels","percent")
];
export const cashMetrics = [
  performanceMetrics[5], m("investingCashFlow","Investing cash flow","Flux d'investissement"),
  m("financingCashFlow","Financing cash flow","Flux de financement"), m("cashMovement","Net cash movement","Variation nette de trésorerie"),
  positionMetrics[3], m("freeCashFlow","Free cash flow","Flux de trésorerie disponible")
];
export const allMetrics = [...new Map([...performanceMetrics,...positionMetrics,...ratioMetrics,...cashMetrics].map(x=>[x.key,x])).values()];
export const years = performance.map(x => Number(x.year)).sort((a,b)=>a-b);
const safe = (n: number | undefined | null): number | null => typeof n === "number" && Number.isFinite(n) ? n : null;
export function difference(a: number | null, b: number | null) {
  return a === null || b === null ? null : a-b;
}
export function growth(a: number | null, b: number | null) {
  return a === null || b === null || b <= 0 ? null : (a-b)/b*100;
}
const ratio = (a: number | null, b: number | null, scale=1) => a === null || b === null || b<=0 ? null : a/b*scale;
export function getHistory(mode: HistoryMode, companyId: string): HistoryRow[] {
  // Do not apply fictional Atlas inputs to a real company or to another demo company.
  if (mode === "empty" || companyId !== "demo-atlas") return [];
  return years.map(year => {
    const f = getFacts(String(year), mode);
    const cash = getCashFacts(String(year), mode, false);
    const perf = performance.find(p=>Number(p.year)===year);
    const revenue=safe(f.revenue), netProfit=safe(f.netProfit), operatingCashFlow=safe(f.operatingCashFlow);
    return {
      year, revenue, expenses: mode==="full" ? safe(perf?.expenses) : null,
      grossProfit:safe(f.grossProfit), operatingProfit:safe(f.operatingProfit), netProfit, operatingCashFlow,
      assets:safe(f.assets), liabilities:safe(f.liabilities), equity:safe(f.equity), cash:safe(f.cash), debt:safe(f.debt),
      workingCapital:difference(safe(f.currentAssets),safe(f.currentLiabilities)),
      currentRatio:ratio(safe(f.currentAssets),safe(f.currentLiabilities)), debtEquity:ratio(safe(f.debt),safe(f.equity)),
      netMargin:ratio(netProfit,revenue,100), cashMargin:ratio(operatingCashFlow,revenue,100),
      investingCashFlow:safe(cash.investingCashFlow), financingCashFlow:safe(cash.financingCashFlow),
      cashMovement:difference(safe(cash.cash),safe(cash.openingCash)), freeCashFlow:difference(operatingCashFlow,safe(cash.capex))
    };
  });
}
export function formatMetric(value: number | null, unit: Unit, language: "en" | "fr", signed=false) {
  if(value===null || !Number.isFinite(value)) return "—";
  let rounded=Number(value.toFixed(unit==="ratio"?2:1));
  const n=new Intl.NumberFormat(language==="fr"?"fr-FR":"en-GB",{minimumFractionDigits:unit==="ratio"?2:1,maximumFractionDigits:unit==="ratio"?2:1}).format(rounded);
  return (signed&&rounded>0?"+":"")+n+(unit==="money"?" M":unit==="ratio"?"×":"%");
}
