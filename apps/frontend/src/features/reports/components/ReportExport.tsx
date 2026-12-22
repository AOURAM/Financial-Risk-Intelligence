import {downloadReport} from "../reportUtils";
import type {Snapshot} from "../reports.types";
export default function ReportExport({s,t}:{s:Snapshot;t:(a:string,b:string)=>string}){return <div className="rp-actions"><button className={s.config.format==="pdf"?"rp-gold":""} onClick={()=>window.print()}>{t("Print / Save PDF","Imprimer / PDF")}</button><button className={s.config.format==="csv"?"rp-gold":""} onClick={()=>downloadReport(s,"csv")}>CSV</button><button className={s.config.format==="xlsx"?"rp-gold":""} onClick={()=>downloadReport(s,"xlsx")}>Excel (.xlsx)</button></div>;}
