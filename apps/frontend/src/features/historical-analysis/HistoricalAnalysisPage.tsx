import { useSearchParams } from "react-router-dom";
import DashboardPage from "../dashboard/DashboardPage";
import type { Language } from "../dashboard/dashboardData";
import { useHistoricalWorkspace } from "./useHistoricalWorkspace";
import type { HistoryTab } from "./historicalAnalysis.types";
import HistoricalHeader from "./components/HistoricalHeader";
import HistoricalFilters from "./components/HistoricalFilters";
import HistoricalOverview from "./components/HistoricalOverview";
import FinancialPerformance from "./components/FinancialPerformance";
import FinancialPosition from "./components/FinancialPosition";
import CashFlowEvolution from "./components/CashFlowEvolution";
import RiskEvolution from "./components/RiskEvolution";
import PeriodComparison from "./components/PeriodComparison";
import HistoricalDataQuality from "./components/HistoricalDataQuality";
import HistoricalEmptyState from "./components/HistoricalEmptyState";
import "./historical-analysis.css";

export default function HistoricalAnalysisPage(){
  const [params]=useSearchParams();
  const key=params.get("preview")||"empty";
  return <DashboardPage key={key} section="historical-analysis" renderContent={language=><HistoricalContent language={language}/>}/>;
}
function HistoricalContent({language}:{language:Language}){
  const w=useHistoricalWorkspace(language);
  const tabs:[HistoryTab,string,string][]=[
    ["overview","Overview","Vue d'ensemble"],["performance","Financial performance","Performance financière"],
    ["position","Financial position","Situation financière"],["cashflow","Cash flow evolution","Évolution des flux"],
    ["risk","Risk evolution","Évolution des risques"],["compare","Period comparison","Comparaison des périodes"]
  ];
  return <div className="fri-history">
    <HistoricalHeader workspace={w}/>
    <HistoricalFilters workspace={w}/>
    {!w.hasData?<HistoricalEmptyState workspace={w}/>:<>
      <nav className="hist-tabs" aria-label={w.t("Historical sections","Sections historiques")}>
        {tabs.map(([id,en,fr])=><button key={id} type="button" aria-pressed={w.tab===id} onClick={()=>w.setTab(id)}>{w.t(en,fr)}</button>)}
      </nav>
      {w.tab==="overview"&&<HistoricalOverview workspace={w}/>}
      {w.tab==="performance"&&<FinancialPerformance workspace={w}/>}
      {w.tab==="position"&&<FinancialPosition workspace={w}/>}
      {w.tab==="cashflow"&&<CashFlowEvolution workspace={w}/>}
      {w.tab==="risk"&&<RiskEvolution workspace={w}/>}
      {w.tab==="compare"&&<PeriodComparison workspace={w}/>}
      <HistoricalDataQuality workspace={w}/>
    </>}
  </div>;
}
