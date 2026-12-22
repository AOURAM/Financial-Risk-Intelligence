import {useState} from "react";
import type {Language,Mode,Personal,Professional,Profile,View} from "./profile.types";
import {makeProfile,memberships,selectMembership,cleanPersonal,validatePersonal,cleanProfessional,validateProfessional} from "./profileData";
export function useProfileWorkspace(language:Language){
 const [mode,setMode]=useState<Mode>("demo"),[profile,setProfile]=useState<Profile>(()=>makeProfile("demo"));
 const [active,setActive]=useState("org-demo-atlas"),[view,setView]=useState<View>("overview"),[notice,setNotice]=useState("");
 const t=(a:string,b:string)=>language==="en"?a:b, l=(x:[string,string])=>x[language==="en"?0:1];
 const members=mode==="demo"?memberships:[],membership=selectMembership(members,active);
 function switchMode(m:Mode){if(mode===m)return;setMode(m);setProfile(makeProfile(m));setActive(m==="demo"?"org-demo-atlas":"");setView("overview");setNotice("");}
 function switchWorkspace(id:string){if(!selectMembership(members,id))return;setActive(id);setView("permissions");setNotice(t("Demo workspace selected for this profile preview only.","Espace démo sélectionné pour cet aperçu du profil uniquement."));}
 function navigate(next:View){setView(next);setNotice("");}
 function savePersonal(p:Personal){if(Object.keys(validatePersonal(p)).length)return false;const personal=cleanPersonal(p);setProfile(old=>({...old,personal,emailStatus:old.personal.email!==personal.email?"unverified":old.emailStatus}));setView("overview");setNotice(t("Profile changes saved for this session only.","Modifications du profil enregistrées uniquement pour cette session."));return true;}
 function saveProfessional(p:Professional){if(validateProfessional(p).length)return false;setProfile(old=>({...old,professional:cleanProfessional(p)}));setView("overview");setNotice(t("Professional information saved for this session only.","Informations professionnelles enregistrées uniquement pour cette session."));return true;}
 return {language,t,l,mode,profile,view,members,membership,notice,setNotice,switchMode,switchWorkspace,navigate,savePersonal,saveProfessional};
}
export type ProfileWorkspace=ReturnType<typeof useProfileWorkspace>;
