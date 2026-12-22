import { useState } from "react";
import { ResponsiveContainer, ComposedChart, Bar, Line, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts";
import { difference, growth, ratioMetrics } from "../historicalAnalysis.data";
import type { MetricKey, Unit } from "../historicalAnalysis.types";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import HistoricalObservations from "./HistoricalObservations";

type Series={key:MetricKey;en:string;fr:string;color:string;kind:"bar"|"line";stack?:string};
export const performanceSeries:Series[]=[
  {key:"revenue",en:"Revenue",fr:"Chiffre d'affaires",color:"#14595A",kind:"bar"},
  {key:"expenses",en:"Operating expenses",fr:"Charges d'exploitation",color:"#C8A96A",kind:"bar"},
  {key:"netProfit",en:"Net profit",fr:"Résultat net",color:"#807398",kind:"line"},
  {key:"operatingCashFlow",en:"Operating CF",fr:"Flux opérationnels",color:"#477DB0",kind:"line"}
];
export function HistoricalChart({workspace:w,title,description,series,unit="money"}:{workspace:HistoricalWorkspace;title:string;description:string;series:Series[];unit?:Unit}){
  const [hidden,setHidden]=useState<MetricKey[]>([]);
  const visible=series.filter(s=>!hidden.includes(s.key));
  const available=visible.some(s=>w.rows.some(r=>r[s.key]!==null));
  return <section className="hist-card hist-chart-card"><h2>{title}</h2><p>{description}</p>
    <div className="hist-legend">{series.map(s=><button type="button" key={s.key} aria-pressed={!hidden.includes(s.key)} onClick={()=>setHidden(prev=>prev.includes(s.key)?prev.filter(x=>x!==s.key):[...prev,s.key])}><i style={{backgroundColor:s.color}}/>{w.t(s.en,s.fr)}</button>)}</div>
    {available?<div className="hist-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={w.rows} margin={{top:15,right:8,left:0,bottom:4}}>
      <CartesianGrid stroke="var(--db-border)" vertical={false}/>
      <XAxis dataKey="year" tick={{fill:"var(--db-muted)",fontSize:11}} tickLine={false}/>
      <YAxis tick={{fill:"var(--db-muted)",fontSize:11}} tickLine={false} width={52} tickFormatter={(n:number)=>w.fmt(n,unit)}/>
      <Tooltip contentStyle={{background:"var(--db-surface)",color:"var(--db-ink)",border:"1px solid var(--db-border)",borderRadius:8}} labelFormatter={year=>w.period(Number(year))} formatter={(value:unknown)=>typeof value==="number"?w.fmt(value,unit):"—"}/>
      {visible.map(s=>s.kind==="bar"?<Bar key={s.key} dataKey={s.key} name={w.t(s.en,s.fr)} fill={s.color} stackId={s.stack} radius={[3,3,0,0]} isAnimationActive={false}/>:<Line key={s.key} dataKey={s.key} name={w.t(s.en,s.fr)} stroke={s.color} dot={{r:3}} strokeWidth={2.3} connectNulls={false} isAnimationActive={false}/>)}
    </ComposedChart></ResponsiveContainer></div>:<div className="hist-chart-empty">{w.t("No values for the selected series and periods.","Aucune valeur pour les séries et périodes sélectionnées.")}</div>}
  </section>;
}
export default function HistoricalOverview({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t,current,previous,first}=w;
  const [group,setGroup]=useState<"ratio"|"percent">("ratio");
  const revenueChange=growth(current?.revenue??null,previous?.revenue??null);
  const marginChange=difference(current?.netMargin??null,previous?.netMargin??null);
  const ocfChange=growth(current?.operatingCashFlow??null,previous?.operatingCashFlow??null);
  const debtChange=difference(current?.debtEquity??null,previous?.debtEquity??null);
  const kpis=[
    {name:t("Revenue growth","Croissance du CA"),value:w.fmt(revenueChange,"percent",true),key:"revenue" as const,unit:"money" as const,color:"#14595A"},
    {name:t("Net profit margin change","Variation de la marge nette"),value:marginChange===null?"—":w.fmt(marginChange,"percent",true).replace("%",t(" pp"," pt")),key:"netMargin" as const,unit:"percent" as const,color:"#807398"},
    {name:t("Operating cash flow change","Variation des flux opérationnels"),value:w.fmt(ocfChange,"percent",true),key:"operatingCashFlow" as const,unit:"money" as const,color:"#477DB0"},
    {name:t("Debt-to-equity change","Variation de l'endettement"),value:w.fmt(debtChange,"ratio",true),key:"debtEquity" as const,unit:"ratio" as const,color:"#C8A96A"}
  ];
  const series:Series[]=ratioMetrics.filter(m=>m.unit===group).map((m,i)=>({key:m.key,en:m.en,fr:m.fr,color:i===0?"#14595A":"#C8A96A",kind:"line"}));
  const statements:string[]=[];
  if(first?.revenue!=null&&current?.revenue!=null&&first.year!==current.year) statements.push(t(`Revenue changed from ${w.fmt(first.revenue,"money")} to ${w.fmt(current.revenue,"money")} MAD.`,`Le chiffre d'affaires est passé de ${w.fmt(first.revenue,"money")} à ${w.fmt(current.revenue,"money")} MAD.`));
  if(revenueChange!==null)statements.push(t(`Revenue change against the comparison period: ${w.fmt(revenueChange,"percent",true)}.`,`Variation du chiffre d'affaires par rapport à la période de référence : ${w.fmt(revenueChange,"percent",true)}.`));
  if(ocfChange!==null)statements.push(t(`Operating cash flow changed by ${w.fmt(ocfChange,"percent",true)}.`,`Les flux opérationnels ont varié de ${w.fmt(ocfChange,"percent",true)}.`));
  const cashDiff=difference(current?.cash??null,previous?.cash??null);
  if(cashDiff!==null)statements.push(t(`Closing cash changed by ${w.fmt(cashDiff,"money",true)} MAD; causes require supporting statements.`,`La trésorerie finale a varié de ${w.fmt(cashDiff,"money",true)} MAD ; les causes nécessitent des justificatifs.`));
  return <>
    <section className="hist-summary"><div className="hist-summary-title">{t("Executive historical summary","Synthèse historique")} · {w.period(w.applied.start)} – {w.period(w.applied.end)}</div><p>{statements.length?statements.join(" "):t("The selected data does not support a comparable trend. Upload the missing reporting periods.","Les données sélectionnées ne permettent pas une tendance comparable. Importez les exercices manquants.")}</p></section>
    <div className="hist-kpis">{kpis.map(k=><article className="hist-card hist-kpi" key={k.key}><span>{k.name}</span><strong style={{borderColor:k.color}}>{k.value}</strong><small>{w.fmt(w.read(current,k.key),k.unit)} {t("vs","contre")} {w.fmt(w.read(previous,k.key),k.unit)}</small><small>{w.period(w.baselineYear)} → {w.period(w.applied.end)} · {k.value==="—"?t("Unavailable","Indisponible"):t("Demo","Démo")}</small></article>)}</div>
    <div className="hist-charts-grid">
      <HistoricalChart workspace={w} title={t("Financial performance evolution","Évolution de la performance financière")} description={t("Annual revenue, expenses, profit and cash generation (M MAD).","CA, charges, résultat et flux opérationnels (M MAD).")} series={performanceSeries}/>
      <div className="hist-chart-wrapper"><div className="hist-toggle">{(["ratio","percent"] as const).map(id=><button key={id} type="button" aria-pressed={group===id} onClick={()=>setGroup(id)}>{id==="ratio"?t("Ratios (×)","Ratios (×)"):t("Margins (%)","Marges (%)")}</button>)}</div><HistoricalChart key={group} workspace={w} title={t("Financial indicator evolution","Évolution des indicateurs")} description={t("Compatible units only; gaps are not interpolated.","Unités compatibles ; les lacunes ne sont pas interpolées.")} series={series} unit={group}/></div>
    </div>
    <HistoricalObservations workspace={w}/>
  </>;
}
