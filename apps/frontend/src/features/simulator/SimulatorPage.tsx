import {useSearchParams} from "react-router-dom";
import DashboardPage from "../dashboard/DashboardPage";
import type {Language} from "../dashboard/dashboardData";
import {useSimulatorWorkspace} from "./useSimulatorWorkspace";
import {modules} from "./simulatorData";
import SimulatorHeader from "./components/SimulatorHeader";
import ScenarioInputs from "./components/ScenarioInputs";
import ScenarioResults from "./components/ScenarioResults";
import ScenarioComparison from "./components/ScenarioComparison";
import "./simulator.css";
export default function SimulatorPage(){
 const [params]=useSearchParams();
 return <DashboardPage key={params.get("preview")||"empty"} section="simulator" renderContent={language=><SimulatorContent language={language}/>}/>;
}
function SimulatorContent({language}:{language:Language}){
 const w=useSimulatorWorkspace(language);
 return <main className="fri-sim"><SimulatorHeader w={w}/>{w.eligible!=="empty"&&<>
 <nav className="sim-tabs" aria-label={w.t("Simulator modules","Modules du simulateur")}>{modules.map(([id,label])=><button key={id} aria-pressed={w.module===id} onClick={()=>w.setModule(id)}>{w.l(label)}</button>)}<button className="sim-compare" aria-pressed={w.compare} onClick={()=>w.setCompare(!w.compare)}>{w.t("Compare A / B / C","Comparer A / B / C")}</button></nav>
 {w.compare?<ScenarioComparison w={w}/>:<div className="sim-workspace"><ScenarioInputs w={w}/><ScenarioResults w={w}/></div>}
 </>}</main>;
}
