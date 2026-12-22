import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import { cashMetrics } from "../historicalAnalysis.data";
import { MetricCards, MetricTable } from "./FinancialPerformance";
import { HistoricalChart } from "./HistoricalOverview";
export default function CashFlowEvolution({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t}=w;
  return <><MetricCards workspace={w} metrics={cashMetrics}/>
    <div className="hist-charts-grid">
      <HistoricalChart workspace={w} title={t("Cash flow evolution","Évolution des flux")} description={t("Operating, investing and financing flows (M MAD).","Flux opérationnels, d'investissement et de financement (M MAD).")} series={[{key:"operatingCashFlow",en:"Operating CF",fr:"Flux opérationnels",kind:"bar",color:"#14595A"},{key:"investingCashFlow",en:"Investing CF",fr:"Investissement",kind:"bar",color:"#C8A96A"},{key:"financingCashFlow",en:"Financing CF",fr:"Financement",kind:"bar",color:"#807398"}]}/>
      <HistoricalChart workspace={w} title={t("Cash reserve evolution","Évolution de la trésorerie")} description={t("Closing cash and net change, where source values exist.","Trésorerie finale et variation nette, selon les données disponibles.")} series={[{key:"cash",en:"Closing cash",fr:"Trésorerie finale",kind:"line",color:"#477DB0"},{key:"cashMovement",en:"Net change",fr:"Variation nette",kind:"bar",color:"#C8A96A"}]}/>
    </div><MetricTable workspace={w} metrics={cashMetrics} title={t("Historical cash flow statement","Tableau historique des flux")} description={t("Free cash flow requires capital expenditure. Missing schedules are intentionally not estimated.","Le flux disponible nécessite les investissements. Les tableaux manquants ne sont pas estimés.")}/></>;
}
