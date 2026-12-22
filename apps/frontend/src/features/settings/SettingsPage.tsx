import AppLayout from "../../components/layout/AppLayout";
import {useDashboardWorkspace} from "../dashboard/useDashboardWorkspace";
import {useSettingsWorkspace} from "./useSettingsWorkspace";
import SettingsNavigation from "./components/SettingsNavigation";
import GeneralSettings from "./components/GeneralSettings";
import NotificationSettings from "./components/NotificationSettings";
import SecuritySettings from "./components/SecuritySettings";
import PrivacySettings from "./components/PrivacySettings";
import AccountSettings from "./components/AccountSettings";
import "./settings.css";
export default function SettingsPage(){const context=useDashboardWorkspace({section:"settings"}),w=useSettingsWorkspace(context),{t}=w;return <AppLayout context={context}><div className="fri-settings"><div className="sh-crumb">{t("Workspace / Settings","Espace / Paramètres")}</div><header className="sh-heading"><div><h1>{t("Settings","Paramètres")}</h1><p>{t("Manage your personal preferences, security and privacy.","Gérez vos préférences personnelles, votre sécurité et votre confidentialité.")}</p></div></header><SettingsNavigation w={w}/>{w.notice&&<div className="sh-info" role="status">{w.notice}<button onClick={()=>w.setNotice("")}>{t("Dismiss","Fermer")}</button></div>}{w.section==="general"&&<GeneralSettings w={w}/>} {w.section==="notifications"&&<NotificationSettings w={w}/>} {["security","sessions","restrictions"].includes(w.section)&&<SecuritySettings w={w}/>} {w.section==="privacy"&&<PrivacySettings w={w}/>} {w.section==="account"&&<AccountSettings w={w}/>}</div></AppLayout>;}
