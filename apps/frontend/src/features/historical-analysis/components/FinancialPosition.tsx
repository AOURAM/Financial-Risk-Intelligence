import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import { positionMetrics } from "../historicalAnalysis.data";
import { MetricCards, MetricTable } from "./FinancialPerformance";
import { HistoricalChart } from "./HistoricalOverview";
export default function FinancialPosition({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t}=w;
  return <><MetricCards workspace={w} metrics={positionMetrics}/><div className="hist-charts-grid">
    <HistoricalChart workspace={w} title={t("Capital structure","Structure du capital")} description={t("Equity and liabilities (M MAD). Earlier balances are shown only if available.","Capitaux propres et passif (M MAD). Les soldes antérieurs ne sont affichés que s'ils sont disponibles.")} series={[{key:"equity",en:"Equity",fr:"Capitaux propres",color:"#14595A",kind:"bar",stack:"capital"},{key:"liabilities",en:"Liabilities",fr:"Passif",color:"#C8A96A",kind:"bar",stack:"capital"}]}/>
    <HistoricalChart workspace={w} title={t("Working capital & cash","Fonds de roulement et trésorerie")} description={t("Single-period values are snapshots, not trends.","Une valeur isolée est un instantané, pas une tendance.")} series={[{key:"workingCapital",en:"Working capital",fr:"Fonds de roulement",color:"#477DB0",kind:"line"},{key:"cash",en:"Cash balance",fr:"Trésorerie",color:"#807398",kind:"line"}]}/>
    </div><MetricTable workspace={w} metrics={positionMetrics} title={t("Historical balance sheet","Bilan historique")}/></>;
}
