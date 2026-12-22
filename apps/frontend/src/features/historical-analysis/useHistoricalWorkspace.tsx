import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCompanyStore, demoCompanies } from "../companies/companyStore";
import type { Language } from "../dashboard/dashboardData";
import type { HistoryFilters, HistoryMode, HistoryTab, HistoryRow } from "./historicalAnalysis.types";
import { allMetrics, formatMetric, getHistory, years, difference, growth } from "./historicalAnalysis.data";

export function useHistoricalWorkspace(language: Language) {
  const t=(en:string,fr:string)=>language==="fr"?fr:en;
  const [params,setParams]=useSearchParams();
  const preview=params.get("preview");
  const mode:HistoryMode=preview==="full"||preview==="partial"?preview:"empty";
  const {companies,selectedCompanyId}=useCompanyStore();
  const options=(mode==="empty"?companies:demoCompanies).filter(c=>c.status==="active");
  const defaultId=(mode==="empty"?options.find(c=>c.id===selectedCompanyId)?.id:options.find(c=>c.id==="demo-atlas")?.id)||options[0]?.id||"";
  const defaults:HistoryFilters={companyId:defaultId,start:years[0],end:years[years.length-1],comparison:"previous",baseline:years[years.length-2]};
  const [draft,setDraft]=useState<HistoryFilters>(defaults);
  const [applied,setApplied]=useState<HistoryFilters>(defaults);
  const [tab,setTab]=useState<HistoryTab>("overview");
  const [error,setError]=useState("");
  const company=options.find(c=>c.id===applied.companyId)||options.find(c=>c.id===defaultId);
  const history=getHistory(mode,company?.id||"");
  const rows=history.filter(r=>r.year>=applied.start&&r.year<=applied.end);
  const current=rows[rows.length-1];
  const baselineYear=applied.comparison==="custom"?applied.baseline:applied.end-1;
  const previous=rows.find(r=>r.year===baselineYear);
  const first=rows[0];
  const hasData=rows.some(r=>allMetrics.some(m=>r[m.key]!==null));
  const annual=history.filter(r=>allMetrics.some(m=>r[m.key]!==null));
  const documentsPath=mode==="empty"?"/documents":"/documents?preview="+mode;
  function apply() {
    if(draft.start>=draft.end||(draft.comparison==="custom"&&(draft.baseline<draft.start||draft.baseline>=draft.end))){
      setError(t("Choose two distinct periods in chronological order.","Choisissez deux périodes distinctes dans l'ordre chronologique."));return;
    }
    if(options.length>0&&!options.some(c=>c.id===draft.companyId)){
      setError(t("Select an active company.","Sélectionnez une entreprise active."));return;
    }
    setError("");setApplied({...draft});
  }
  function reset(){setDraft({...defaults});setApplied({...defaults});setError("");}
  function changeMode(next:HistoryMode){
    const query=new URLSearchParams(params);
    if(next==="empty")query.delete("preview");else query.set("preview",next);
    setParams(query);
  }
  const fmt=(n:number|null,unit:"money"|"ratio"|"percent",signed=false)=>formatMetric(n,unit,language,signed);
  const period=(y:number)=>t("FY","Ex.")+" "+y;
  const read=(row:HistoryRow|undefined,key:typeof allMetrics[number]["key"])=>row?.[key]??null;
  function exportCsv(){
    if(!hasData)return;
    const cell=(value:unknown)=>'"'+String(value??"").replace(/"/g,'""')+'"';
    const header=["company_id","source","currency","framework","scope","frequency","year","metric","unit","value","baseline_year","baseline_value","absolute_change","percentage_change","evidence"];
    const records=rows.flatMap(row=>allMetrics.map(m=>{
      const value=row[m.key], isCurrent=row.year===applied.end, base=isCurrent?read(previous,m.key):null;
      return [company?.id,"fictional_demo","MAD","CGNC","individual","annual",row.year,m.key,m.unit,value,isCurrent?baselineYear:null,base,isCurrent?difference(value,base):null,isCurrent&&m.unit==="money"?growth(value,base):null,value===null?"unavailable":"fictional_demo"];
    }));
    const csv=[header,...records].map(r=>r.map(cell).join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8;"}));
    const a=document.createElement("a");a.href=url;a.download="fri-historical-demo-"+applied.start+"-"+applied.end+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return {language,t,mode,options,company,draft,setDraft,applied,apply,reset,error,tab,setTab,changeMode,history,rows,current,previous,first,baselineYear,hasData,annual,documentsPath,fmt,period,read,exportCsv};
}
export type HistoricalWorkspace=ReturnType<typeof useHistoricalWorkspace>;
