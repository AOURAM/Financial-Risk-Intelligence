import {useSearchParams} from "react-router-dom";
import DashboardPage from "../dashboard/DashboardPage";
import type {Language} from "../dashboard/dashboardData";
import {useReportsWorkspace} from "./useReportsWorkspace";
import ReportsOverview from "./components/ReportsOverview";
import ReportTemplateSelector from "./components/ReportTemplateSelector";
import ReportConfiguration from "./components/ReportConfiguration";
import ReportPreview from "./components/ReportPreview";
import SnapshotManager from "./components/SnapshotManager";
import "./reports.css";
export default function ReportsPage(){const [p]=useSearchParams();return <DashboardPage key={p.get("preview")||"empty"} section="reports" renderContent={language=><ReportsContent language={language}/>}/>;}
function ReportsContent({language}:{language:Language}){const w=useReportsWorkspace(language),{t}=w;return <div className="fri-reports"><div className="rp-context"><span>{t("Workspace / Reports","Espace / Rapports")}</span><div className="rp-actions">{(["full","partial","empty"] as const).map((m,i)=><button key={m} aria-pressed={w.mode===m} onClick={()=>w.switchMode(m)}>{[t("Demo","Démo"),t("Partial","Partiel"),t("Live / empty","Réel / vide")][i]}</button>)}</div></div><div className="rp-card rp-company"><label>{t("Selected company","Entreprise sélectionnée")} <select value={w.companyId} onChange={e=>w.chooseCompany(e.target.value)}>{!w.company&&<option value="">{t("No company","Aucune entreprise")}</option>}{w.companies.map(c=><option key={c.id} value={c.id}>{c.legalName}</option>)}</select></label><span>{w.company?.framework??"—"} · {w.company?.currency??"—"} · {w.eligible?t("Fictional demo","Démo fictive"):t("No data connected","Aucune donnée connectée")}</span></div>{w.notice&&<div className="rp-card rp-notice" role="status">{w.notice}<button onClick={()=>w.setNotice("")}>{t("Dismiss","Fermer")}</button></div>}{w.view==="workspace"&&<ReportsOverview w={w}/>} {w.view==="templates"&&<ReportTemplateSelector w={w}/>} {w.view==="config"&&<ReportConfiguration w={w}/>} {w.view==="preview"&&w.preview&&<ReportPreview w={w}/>} {w.view==="snapshots"&&<SnapshotManager w={w}/>}</div>;}
