import {useState} from "react";
import {useSearchParams} from "react-router-dom";
import {demoCompanies,useCompanyStore} from "../companies/companyStore";
import {assess,baseline,blankContract,demoContracts,scenarioTerms} from "./contractRiskData";
import type {Contract,Language,Terms,Label,Status} from "./contractRisk.types";
import {contractViewQuery,readContractView,type View} from "./contractNavigation";
export type {View} from "./contractNavigation";
export function useContractWorkspace(language:Language){
 const t=(en:string,fr:string)=>language==="fr"?fr:en,l=(label:Label)=>label[language==="fr"?1:0];
 const [params,setParams]=useSearchParams(), mode=params.get("preview")==="full"?"full":params.get("preview")==="partial"?"partial":"empty";
 const store=useCompanyStore(),companies=(mode==="empty"?store.companies:demoCompanies).filter(c=>c.status==="active");
 const [companyId,setCompanyId]=useState(mode==="empty"?store.selectedCompanyId??companies[0]?.id??"":"demo-atlas");
 const company=companies.find(c=>c.id===companyId),demo=companyId==="demo-atlas"&&mode!=="empty";
 const [records,setRecords]=useState<Record<string,Contract[]>>(()=>demo?{"demo-atlas":demoContracts(mode==="partial")}:{}),contracts=records[companyId]??[];
 const [draft,setDraft]=useState<Contract|null>(null);
 const requestedView=readContractView(params.get("contractView"));
 const view:View=(requestedView==="form"||requestedView==="import")&&!draft?"list":requestedView;
 const selected=params.get("contractId");
 function setView(next:View){setParams(contractViewQuery(params,next));}
 const [scenarioState,setScenarioState]=useState<Record<string,Terms[]>>({}),[scenarioIndex,setScenarioIndex]=useState(0),[search,setSearch]=useState(""),[filter,setFilter]=useState<Status|"all">("all");
 const [pressure,setPressure]=useState<"all"|"gap"|"self"|"missing">("all");
 const contract=selected?contracts.find(c=>c.id===selected):contracts[0],opening=demo&&mode==="full"&&contract?.currency==="MAD"&&contract.fictional?baseline.cash:null;
 const scenarios=contract?scenarioState[contract.id]??scenarioTerms(contract):[],results=contract?scenarios.map(s=>assess(contract,s,opening)):[];
 const current=results[scenarioIndex],actual=contract?assess(contract,scenarioTerms(contract)[0],opening):undefined;
 function setCompany(id:string){setCompanyId(id);setParams(contractViewQuery(params,"list",null));setDraft(null);setScenarioIndex(0);if(id==="demo-atlas"&&mode!=="empty"&&!records[id])setRecords(p=>({...p,[id]:demoContracts(mode==="partial")}));}
 function switchMode(next:string){const q=contractViewQuery(params,"list",null);if(next==="empty")q.delete("preview");else q.set("preview",next);setParams(q);}
 function create(next:"form"|"import"){setDraft(blankContract("CTR-"+Date.now().toString(36).toUpperCase(),company?.currency||"MAD",demo));setView(next);}
 function edit(c:Contract,next:"form"|"import"="form"){setDraft({...c,milestones:c.milestones.map(x=>({...x})),costs:c.costs.map(x=>({...x}))});setView(next);}
 function save(){if(!draft||!companyId||!draft.name.trim())return;const c={...draft,name:draft.name.trim()};setRecords(p=>({...p,[companyId]:[...(p[companyId]??[]).filter(x=>x.id!==c.id),c]}));setScenarioState(p=>({...p,[c.id]:scenarioTerms(c)}));setScenarioIndex(0);setParams(contractViewQuery(params,"assessment",c.id));}
 function open(c:Contract,next:View="assessment"){setScenarioIndex(0);setParams(contractViewQuery(params,next,c.id));}
 function changeTerms(patch:Partial<Terms>){if(!contract)return;setScenarioState(p=>({...p,[contract.id]:scenarios.map((s,i)=>i===scenarioIndex?{...s,...patch}:s)}));}
 function resetTerms(){if(contract)setScenarioState(p=>({...p,[contract.id]:scenarioTerms(contract)}));}
 function duplicateTerms(){if(contract&&scenarioIndex!==0)setScenarioState(p=>({...p,[contract.id]:scenarios.map((s,i)=>i===scenarioIndex?{...scenarios[0],name:s.name}:s)}));}
 const fmt=(x:number|null,currency=contract?.currency||company?.currency||"MAD")=>x===null?t("Unavailable","Indisponible"):new Intl.NumberFormat(language==="fr"?"fr-MA":"en-US",{maximumFractionDigits:2}).format(x)+" M "+currency;
 const percent=(x:number|null)=>x===null?t("Unavailable","Indisponible"):new Intl.NumberFormat(language==="fr"?"fr-MA":"en-US",{maximumFractionDigits:1}).format(x)+"%";
 const forRecord=(c:Contract)=>assess(c,scenarioTerms(c)[0],demo&&mode==="full"&&c.currency==="MAD"&&c.fictional?baseline.cash:null);
 const filtered=contracts.filter(c=>{const r=forRecord(c);return (c.name+" "+c.customer+" "+c.id).toLowerCase().includes(search.toLowerCase())&&(filter==="all"||c.status===filter)&&(pressure==="all"||(pressure==="missing"?r.gap===null:pressure==="gap"?r.gap!==null&&r.gap>0:r.gap===0));});
 function exportCsv(all=false){if(!contract)return;const selectedIndices=all?[0,1,2]:[0];const rows:unknown[][]=[["source","contract","currency","scenario","record_type","key","value","details"]];selectedIndices.forEach(i=>{const r=all?results[i]:actual!,s=all?scenarios[i]:scenarioTerms(contract)[0];const prefix=[contract.fictional?"fictional_demo":"manual_hypothetical",contract.name,contract.currency,s.name];Object.entries(s).forEach(([k,v])=>rows.push([...prefix,"assumption",k,v,""]));Object.entries(contract).forEach(([k,v])=>rows.push([...prefix,"contract",k,typeof v==="object"?JSON.stringify(v):v,""]));for(const k of ["value","cost","profit","margin","gap","companyLowest","breakEven","trough"] as const)rows.push([...prefix,"metric",k,r[k],""]);r.events.forEach(e=>rows.push([...prefix,"event",e.date,e.cash,JSON.stringify(e)]));r.missing.forEach(m=>rows.push([...prefix,"missing",l(m),"",""]));});const cell=(v:unknown)=>{let s=String(v??"");if(typeof v==="string"&&/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const url=URL.createObjectURL(new Blob(["\uFEFF",rows.map(r=>r.map(cell).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8;"}));const a=document.createElement("a");a.href=url;a.download="fri-contract-assessment.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return {t,l,mode,demo,company,companies,companyId,setCompany,switchMode,contracts,view,setView,contract,draft,setDraft,create,edit,save,open,scenarios,results,current,actual,scenarioIndex,setScenarioIndex,changeTerms,resetTerms,duplicateTerms,search,setSearch,filter,setFilter,pressure,setPressure,filtered,forRecord,fmt,percent,exportCsv,opening};
}
export type Workspace=ReturnType<typeof useContractWorkspace>;
