import AppLayout from "../../components/layout/AppLayout";
import {useDashboardWorkspace} from "../dashboard/useDashboardWorkspace";
import {useHelpSupportWorkspace} from "./useHelpSupportWorkspace";
import HelpOverview from "./components/HelpOverview";
import HelpSearch from "./components/HelpSearch";
import KnowledgeBase from "./components/KnowledgeBase";
import HelpArticle from "./components/HelpArticle";
import FinancialGlossary from "./components/FinancialGlossary";
import ContactSupport from "./components/ContactSupport";
import SupportTickets from "./components/SupportTickets";
import "../settings/settings.css";
export default function HelpSupportPage(){const context=useDashboardWorkspace({section:"help-support"}),w=useHelpSupportWorkspace(context.language),{t}=w;return <AppLayout context={context}><div className="fri-help"><div className="sh-crumb">{t("Workspace / Help & Support","Espace / Aide et assistance")}</div><header className="sh-heading"><div><h1>{t("Help & Support","Aide et assistance")}</h1><p>{t("Documentation, financial terminology and support resources.","Documentation, terminologie financière et ressources d’assistance.")}</p></div>{w.view!=="overview"&&<button onClick={()=>w.navigate("overview")}>{t("Back to help center","Retour au centre d’aide")}</button>}</header>{w.notice&&<div className="sh-info" role="status">{w.notice}</div>}{w.view==="overview"&&<HelpOverview w={w}/>} {w.view==="knowledge"&&<KnowledgeBase w={w}/>} {w.view==="article"&&<HelpArticle w={w}/>} {w.view==="search"&&<HelpSearch w={w}/>} {w.view==="glossary"&&<FinancialGlossary w={w}/>} {["contact","issue"].includes(w.view)&&<ContactSupport w={w}/>} {["tickets","detail"].includes(w.view)&&<SupportTickets w={w}/>}</div></AppLayout>;}
