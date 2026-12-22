import {useState,useEffect} from "react";
import type {WorkspaceContext} from "../dashboard/useDashboardWorkspace";
import type {Preferences,Section,Language} from "./settings.types";
import {defaults,readPreferences,writePreferences} from "./settingsData";
export function useSettingsWorkspace(context:WorkspaceContext){
 const {t,language,dark,setLanguage,setDark}=context;
 const [section,setSection]=useState<Section>("general"),[prefs,setPrefs]=useState(readPreferences),[saved,setSaved]=useState(readPreferences),[notice,setNotice]=useState("");
 const [draftLanguage,setDraftLanguage]=useState<Language>(language),[draftDark,setDraftDark]=useState(dark);
 useEffect(()=>{setDraftLanguage(language);setDraftDark(dark);},[language,dark]);
 function navigate(s:Section){setSection(s);setNotice("");}
 function patch(p:Partial<Preferences>){setPrefs(prev=>({...prev,...p}));}
 function save(){const ok=writePreferences(prefs);setSaved(prefs);setLanguage(draftLanguage);setDark(draftDark);setNotice(ok?t("Preferences saved on this browser. Notification delivery is not connected.","Préférences enregistrées dans ce navigateur. L’envoi des notifications n’est pas connecté."):t("Storage not available. Changes may be lost when leaving this page.","Stockage indisponible. Les modifications peuvent être perdues en quittant la page."));}
 function reset(){setPrefs(defaults());setDraftLanguage("en");setDraftDark(false);setNotice(t("Default values staged. Save to apply.","Valeurs par défaut préparées. Enregistrez pour appliquer."));}
 function cancel(){setPrefs(saved);setDraftLanguage(language);setDraftDark(dark);setNotice("");}
 function toggle(id:string,channel:"inApp"|"email",checked:boolean){setPrefs(p=>({...p,notifications:{...p.notifications,[id]:{...p.notifications[id],[channel]:checked}}}));}
 return {context,t,language,dark,section,navigate,prefs,patch,save,reset,cancel,notice,setNotice,draftLanguage,setDraftLanguage,draftDark,setDraftDark,toggle};
}
export type SettingsWorkspace=ReturnType<typeof useSettingsWorkspace>;
