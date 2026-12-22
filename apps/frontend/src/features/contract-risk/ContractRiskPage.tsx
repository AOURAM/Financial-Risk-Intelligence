import {useSearchParams} from "react-router-dom";
import DashboardPage from "../dashboard/DashboardPage";
import type {Language} from "../dashboard/dashboardData";
import {useContractWorkspace} from "./useContractWorkspace";
import ContractOverview from "./components/ContractOverview";
import ContractForm from "./components/ContractForm";
import ContractAssessment,{Timeline,Diagnostics} from "./components/ContractAssessment";
import ContractNegotiation,{Comparison} from "./components/ContractNegotiation";
import "./contract-risk.css";
import {contractViews,isDetailView} from "./contractNavigation";
export default function ContractRiskPage(){const [p]=useSearchParams();return <DashboardPage key={p.get("preview")||"empty"} section="contract-risk" renderContent={language=><ContractContent language={language}/>}/>;}
function ContractContent({language}:{language:Language}){
 const w=useContractWorkspace(language),{t}=w;
 const detailPage=isDetailView(w.view);
 const detail=w.contract&&detailPage;
 const heading=contractViews.find(([id])=>id===w.view);
 return <div className="fri-contract"><div className="cr-context"><span>{t("Workspace / Analysis / Contract Risk","Espace / Analyse / Risque contractuel")}</span><span className="cr-badge">{t("Hypothetical · separate from actual records","Hypothétique · hors comptes réels")}</span><div className="cr-actions">{(["full","partial","empty"] as const).map((mode,i)=><button key={mode} aria-pressed={mode===w.mode} onClick={()=>w.switchMode(mode)}>{[t("Demo","Démo"),t("Partial","Partiel"),t("Live / empty","Réel / vide")][i]}</button>)}</div></div><div className="cr-company"><label>{t("Selected company","Entreprise sélectionnée")}<select value={w.companyId} onChange={e=>w.setCompany(e.target.value)}>{!w.company&&<option value="">{t("Select company","Sélectionnez une entreprise")}</option>}{w.companies.map(c=><option key={c.id} value={c.id}>{c.legalName}</option>)}</select></label><span>{w.company?.country||"—"} · {w.company?.framework||"—"} · {w.company?.currency||"—"} {w.demo?" · FY2025 (demo)":""}</span>{w.view!=="list"&&<button onClick={()=>w.setView("list")}>{t("Back to contracts","Retour aux contrats")}</button>}</div>
 {w.view==="list"&&<ContractOverview w={w}/>}
 {(w.view==="form"||w.view==="import")&&<ContractForm w={w}/>}
 {detailPage&&!w.contract&&<section className="cr-card cr-empty"><h2>{t("Select a contract first","Sélectionnez d’abord un contrat")}</h2><p>{t("Choose an existing contract or create a new one before opening this analysis.","Choisissez un contrat existant ou créez-en un avant d’ouvrir cette analyse.")}</p><button className="cr-gold" onClick={()=>w.setView("list")}>{t("Go to contracts overview","Voir les contrats")}</button></section>}
 {detail&&<><div className="cr-detail-nav"><div><h1>{heading?t(heading[1],heading[2]):""}</h1><label className="cr-company">{t("Selected contract","Contrat sélectionné")}<select value={w.contract!.id} onChange={e=>{const c=w.contracts.find(c=>c.id===e.target.value);if(c)w.open(c,w.view);}}>{w.contracts.map(c=><option key={c.id} value={c.id}>{c.name} · {c.id}</option>)}</select></label></div><div className="cr-actions"><button onClick={()=>w.edit(w.contract!)}>{t("Edit terms","Modifier les conditions")}</button><button className="cr-gold" onClick={()=>w.exportCsv(w.view==="comparison"||w.view==="negotiation")}>{t("Export financial assessment","Exporter l’évaluation")}</button></div></div>
 {w.view==="assessment"&&<ContractAssessment w={w}/>}
 {w.view==="timeline"&&<Timeline w={w}/>}
 {w.view==="diagnostics"&&<Diagnostics w={w}/>}
 {w.view==="negotiation"&&<ContractNegotiation w={w}/>}
 {w.view==="comparison"&&<Comparison w={w}/>}
 </>}
 </div>;
}
