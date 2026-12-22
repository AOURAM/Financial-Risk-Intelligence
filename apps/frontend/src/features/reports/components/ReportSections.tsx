import type {ReportSection,Snapshot} from "../reports.types";
import {formatRow} from "../reportUtils";
import {statusLabel} from "./ReportEvidence";
export default function ReportSections({s,report}:{s:ReportSection;report:Snapshot}){
 const l=report.config.language,t=(a:string,b:string)=>l==="en"?a:b;
 const historic=s.id==="history"&&report.config.charts?s.rows.filter(r=>r.value!==null&&r.label===(l==="en"?"Revenue":"Chiffre d’affaires")):[];
 const max=Math.max(1,...historic.map(r=>Number(r.value)));
 return <section id={"rp-section-"+s.id} className="rp-paper-section"><header><h2>{s.title}</h2><span className="rp-paper-tag">{statusLabel(s.status,l)}</span></header>{s.kind==="hypothetical"&&<p className="rp-paper-alert">{t("Hypothetical · separate from historical references","Hypothétique · séparé des références historiques")}</p>}
 {historic.length>0&&<div className="rp-chart" aria-label={t("Revenue by year","Chiffre d’affaires par année")}>{historic.map(r=><div key={r.period}><span>{r.period}</span><div><i style={{width:(Number(r.value)/max*100)+"%"}}/></div><strong>{formatRow(r,l)}</strong></div>)}</div>}
 {s.rows.length>0&&<table><thead><tr><th>{t("Indicator","Indicateur")}</th><th>{t("Period","Période")}</th><th>{t("Value","Valeur")}</th><th>{t("Source","Source")}</th></tr></thead><tbody>{s.rows.map((r,i)=><tr key={i}><td>{r.label}</td><td>{r.period}</td><td>{formatRow(r,l)}</td><td>{r.source}</td></tr>)}</tbody></table>}
 {s.notes.map((n,i)=><p key={i} className="rp-paper-note">{n}</p>)}</section>;
}
