import {useState} from "react";
import {useSearchParams} from "react-router-dom";
import {demoCompanies,useCompanyStore} from "../companies/companyStore";
import type {Language} from "../dashboard/dashboardData";
import type {Module,Mode,Scenario,Label,Unit} from "./simulator.types";
import {calculate,drivers,newScenario,presets} from "./simulatorData";
export function useSimulatorWorkspace(language:Language){
 const t=(en:string,fr:string)=>language==="fr"?fr:en, l=(label:Label)=>label[language==="fr"?1:0];
 const [params,setParams]=useSearchParams(), preview=params.get("preview");
 const mode:Mode=preview==="full"||preview==="partial"?preview:"empty";
 const store=useCompanyStore(), options=(mode==="empty"?store.companies:demoCompanies).filter(c=>c.status==="active");
 const [companyId,setCompanyId]=useState(mode==="empty"?store.selectedCompanyId??options[0]?.id??"": "demo-atlas");
 const company=options.find(c=>c.id===companyId);
 const eligible:Mode=company?.id==="demo-atlas"?mode:"empty";
 const [module,setModule]=useState<Module>("health");
 const [drafts,setDrafts]=useState<Partial<Record<Module,Scenario[]>>>({});
 const [active,setActive]=useState<Partial<Record<Module,number>>>({});
 const [compare,setCompare]=useState(false);
 const scenarios=drafts[module]??[newScenario(module,1,"Scenario A")], id=active[module]??scenarios[0].id;
 const scenario=scenarios.find(s=>s.id===id)??scenarios[0];
 const result=calculate(module,scenario,eligible);
 function write(next:Scenario[]){setDrafts(prev=>({...prev,[module]:next}));}
 function update(patch:Partial<Scenario>){write(scenarios.map(s=>s.id===scenario.id?{...s,...patch}:s));}
 function setValue(key:string,value:number){if(Number.isFinite(value))update({values:{...scenario.values,[key]:value}});}
 function add(duplicate=false){if(scenarios.length>=3)return;const nextId=Math.max(...scenarios.map(s=>s.id))+1;const name=t("Scenario ","Scénario ")+String.fromCharCode(65+nextId-1);write([...scenarios,duplicate?{...scenario,id:nextId,name,values:{...scenario.values},weeks:scenario.weeks.map(w=>({...w}))}:newScenario(module,nextId,name)]);setActive(p=>({...p,[module]:nextId}));}
 function reset(){const fresh=newScenario(module,scenario.id,scenario.name);update(fresh);}
 function resetAll(){write([newScenario(module,1,"Scenario A")]);setActive(p=>({...p,[module]:1}));}
 function preset(key:string){const values=presets.find(p=>p[0]===key)?.[2][module];if(!values)return;update({values:{...newScenario(module,scenario.id,scenario.name).values,...values}});}
 function switchMode(next:Mode){const p=new URLSearchParams(params);if(next==="empty")p.delete("preview");else p.set("preview",next);setParams(p);}
 function switchCompany(next:string){setCompanyId(next);setDrafts({});setActive({});setCompare(false);}
 const fmt=(n:number|null,unit:Unit="money")=>n===null?t("Unavailable","Indisponible"):new Intl.NumberFormat(language==="fr"?"fr-MA":"en-US",{maximumFractionDigits:unit==="ratio"?2:1}).format(n)+({money:" M MAD",ratio:"×",percent:"%",count:"",months:t(" months"," mois")}[unit]);
 function exportCsv(all=false){
  if(eligible==="empty")return;
  const safe=(x:unknown)=>{let s=String(x??"");if(typeof x==="string"&&/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const selected=all?scenarios:[scenario], rows:unknown[][]=[["company","source","period","module","scenario","type","key","unit","baseline","simulated","details"]];
  selected.forEach(s=>{
   const r=calculate(module,s,eligible),common=[company?.id,"fictional_demo","FY2025",module,s.name];
   for(const [key,val] of Object.entries(s.values))rows.push([...common,"assumption",key,"",null,val,""]);
   if(module==="cash")s.weeks.forEach((w,i)=>rows.push([...common,"weekly_input",i+1,"M MAD",null,null,JSON.stringify({start:s.start,confirmed:s.ready,...w})]));
   r.metrics.forEach(m=>rows.push([...common,"metric",m.id,m.unit,m.baseline,m.value,""]));
   r.table?.rows.forEach((row,i)=>rows.push([...common,"schedule",i+1,"",null,null,JSON.stringify(row)]));
   if(r.error)rows.push([...common,"unavailable","",null,null,null,l(r.error)]);
   r.notes.forEach(note=>rows.push([...common,"limitation","",null,null,null,l(note)]));
  });
  const url=URL.createObjectURL(new Blob(["\uFEFF",rows.map(r=>r.map(safe).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8;"}));
  const a=document.createElement("a");a.href=url;a.download="fri-simulator-"+module+".csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function rename(id:number,name:string){write(scenarios.map(s=>s.id===id?{...s,name}:s));}
 return {rename,t,l,mode,eligible,company,options,companyId,switchCompany,switchMode,module,setModule,scenario,scenarios,result,update,setValue,reset,resetAll,add,preset,compare,setCompare,setActive:(id:number)=>setActive(p=>({...p,[module]:id})),fmt,exportCsv,drivers:drivers[module]};
}
export type Workspace=ReturnType<typeof useSimulatorWorkspace>;
