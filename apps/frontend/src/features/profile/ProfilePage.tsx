import {ArrowLeft} from "lucide-react";
import DashboardPage from "../dashboard/DashboardPage";
import type {Language} from "../dashboard/dashboardData";
import {useProfileWorkspace} from "./useProfileWorkspace";
import ProfileHeader from "./components/ProfileHeader";
import PersonalInformation from "./components/PersonalInformation";
import ProfessionalInformation from "./components/ProfessionalInformation";
import OrganizationMemberships from "./components/OrganizationMemberships";
import AccessPermissions from "./components/AccessPermissions";
import AccountInformation from "./components/AccountInformation";
import "./profile.css";
export default function ProfilePage(){return <DashboardPage section="profile" renderContent={language=><ProfileContent language={language}/>}/>;}
function ProfileContent({language}:{language:Language}){
 const w=useProfileWorkspace(language),{t}=w;
 return <div className="fri-profile"><div className="pf-context"><span>{t("Workspace / Profile","Espace / Profil")}</span><div className="pf-actions" aria-label={t("Account preview","Aperçu du compte")}><button aria-pressed={w.mode==="demo"} onClick={()=>w.switchMode("demo")}>{t("Demo account","Compte démo")}</button><button aria-pressed={w.mode==="new"} onClick={()=>w.switchMode("new")}>{t("New account","Nouveau compte")}</button></div></div>
 <div className="pf-info pf-preview-note">{t("Fictional profile preview · session only. Workspace selection does not authenticate a user or switch financial data in other modules.","Aperçu fictif du profil · session uniquement. Le choix d’espace ne connecte pas un utilisateur et ne change pas les données des autres modules.")}</div>
 {w.notice&&<div className="pf-success" role="status">{w.notice}<button onClick={()=>w.setNotice("")}>{t("Dismiss","Fermer")}</button></div>}
 {w.view!=="overview"&&<button className="pf-back" onClick={()=>w.navigate(w.view==="permissions"?"memberships":"overview")}><ArrowLeft size={16}/>{w.view==="permissions"?t("Back to memberships","Retour aux adhésions"):t("Back to profile","Retour au profil")}</button>}
 {w.view==="overview"&&<><ProfileHeader w={w}/><div className="pf-grid"><PersonalInformation w={w}/><ProfessionalInformation w={w}/></div><OrganizationMemberships w={w}/><div className="pf-bottom-grid"><AccessPermissions w={w}/><AccountInformation w={w}/></div></>}
 {w.view==="personal"&&<PersonalInformation key={w.mode+"-personal"} w={w} edit/>}
 {w.view==="professional"&&<ProfessionalInformation key={w.mode+"-professional"} w={w} edit/>}
 {w.view==="memberships"&&<OrganizationMemberships w={w} full/>}
 {w.view==="permissions"&&<><ProfileHeader w={w}/><AccessPermissions w={w} full/></>}
 </div>;
}
