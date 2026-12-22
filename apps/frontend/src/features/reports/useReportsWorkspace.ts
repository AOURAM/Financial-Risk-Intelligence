import {useState} from "react";
import {useSearchParams} from "react-router-dom";
import {demoCompanies,useCompanyStore} from "../companies/companyStore";
import type {Language,DashboardMode} from "../dashboard/dashboardData";
import {defaultConfig,makeSnapshot} from "./reportsData";
import type {Config,Snapshot,TemplateId} from "./reports.types";
import {readPreferences} from "../settings/settingsData";
function preferredConfig(id:TemplateId,language:Language):Config{const p=readPreferences();return {...defaultConfig(id,p.reportLanguage==="interface"?language:p.reportLanguage),format:p.reportFormat};}
const KEY="fri-demo-report-snapshots-v1";
let memory:Snapshot[]=[];
function read():Snapshot[]{try {const x=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(x)?x.filter(s=>s?.companyId==="demo-atlas"&&typeof s.id==="string"&&Array.isArray(s.sections)&&s.config&&["full","partial"].includes(s.mode)):[];}catch{return memory;}}
function persist(s:Snapshot[]){memory=s;try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
export function useReportsWorkspace(language:Language){
 const [params,setParams]=useSearchParams(),p=params.get("preview");
 const mode:DashboardMode=p==="full"||p==="partial"?p:"empty";
 const store=useCompanyStore();
 const companies=mode==="empty"?store.companies.filter(c=>c.status==="active"):demoCompanies;
 const [companyId,setCompanyId]=useState(mode==="empty"?store.selectedCompanyId??companies[0]?.id??"":"demo-atlas");
 const company=companies.find(c=>c.id===companyId),eligible=mode!=="empty"&&companyId==="demo-atlas";
 const [snapshots,setSnapshots]=useState(read),[view,setView]=useState<"workspace"|"templates"|"config"|"preview"|"snapshots">("workspace");
 const [config,setConfig]=useState<Config>(()=>preferredConfig("summary",language));
 const [preview,setPreview]=useState<Snapshot|null>(null),[saved,setSaved]=useState(false),[notice,setNotice]=useState("");
 const [query,setQuery]=useState(""),[filter,setFilter]=useState("all"),[yearFilter,setYearFilter]=useState("all"),[showArchived,setShowArchived]=useState(false);
 const t=(en:string,fr:string)=>language==="en"?en:fr;
 const scoped=eligible?snapshots.filter(s=>s.companyId===companyId&&s.mode===mode):[];
 const filtered=scoped.filter(s=>s.archived===showArchived&&(filter==="all"||s.config.template===filter)&&(yearFilter==="all"||s.config.year===yearFilter)&&s.config.title.toLowerCase().includes(query.toLowerCase()));
 function switchMode(next:DashboardMode){const q=new URLSearchParams(params);if(next==="empty")q.delete("preview");else q.set("preview",next);setParams(q);}
 function chooseCompany(id:string){setCompanyId(id);setView("workspace");setPreview(null);setNotice("");}
 function configure(id:TemplateId){setConfig({...preferredConfig(id,language),contractId:mode==="partial"?"CTR-PARTIAL":"CTR-2026-041"});setView("config");}
 function generate(){if(!eligible||!config.title.trim()||!config.sections.some(x=>x!=="method"))return;setPreview(makeSnapshot(config,mode,companyId));setSaved(false);setView("preview");}
 function open(s:Snapshot){setPreview(s);setSaved(true);setView("preview");}
 function update(list:Snapshot[]){setSnapshots(list);const ok=persist(list);setNotice(ok?t("Saved in this browser (demo only).","Enregistré dans ce navigateur (démo)."):t("Browser storage unavailable; changes retained only in this session.","Stockage indisponible ; changements conservés uniquement en session."));}
 function save(){if(!preview||saved)return;update([...snapshots,preview]);setSaved(true);}
 function archive(s:Snapshot){update(snapshots.map(x=>x.id===s.id?{...x,archived:!x.archived}:x));}
 function duplicate(s:Snapshot){setConfig({...s.config,title:s.config.title+" — "+t("copy","copie"),sections:[...s.config.sections]});setView("config");}
 function edit(){if(!preview)return;setConfig({...preview.config,sections:[...preview.config.sections]});setView("config");}
 return {language,t,mode,companies,companyId,company,eligible,chooseCompany,switchMode,snapshots,scoped,filtered,view,setView,config,setConfig,preview,saved,notice,setNotice,query,setQuery,filter,setFilter,yearFilter,setYearFilter,showArchived,setShowArchived,configure,generate,open,save,archive,duplicate,edit};
}
export type ReportsWorkspace=ReturnType<typeof useReportsWorkspace>;
