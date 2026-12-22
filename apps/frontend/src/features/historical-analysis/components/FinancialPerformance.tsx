import { performanceMetrics, growth } from "../historicalAnalysis.data";
import type { MetricDefinition } from "../historicalAnalysis.types";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import { HistoricalChart, performanceSeries } from "./HistoricalOverview";

export function MetricTable({workspace:w,metrics,title,description}:{workspace:HistoricalWorkspace;metrics:MetricDefinition[];title:string;description?:string}){
  return <section className="hist-card"><h2>{title}</h2>{description&&<p>{description}</p>}
    <div className="hist-table-wrap"><table><thead><tr><th>{w.t("Indicator","Indicateur")}</th>{w.rows.map(r=><th key={r.year}>{w.period(r.year)}</th>)}<th>{w.t("Range change","Variation sur la période")}</th></tr></thead><tbody>
    {metrics.map(m=><tr key={m.key}><th scope="row">{w.t(m.en,m.fr)}</th>{w.rows.map(r=><td key={r.year}>{w.fmt(r[m.key],m.unit)}</td>)}<td>{m.unit==="money" ? w.fmt(growth(w.read(w.current,m.key),w.read(w.first,m.key)),"percent",true):"—"}</td></tr>)}
    </tbody></table></div><small>{w.t("— = unavailable. All displayed monetary figures are in millions of MAD.","— = indisponible. Les montants sont en millions de MAD.")}</small>
  </section>;
}
export function MetricCards({workspace:w,metrics}:{workspace:HistoricalWorkspace;metrics:MetricDefinition[]}){
  return <div className="hist-mini-kpis">{metrics.map(m=><article className="hist-card hist-mini" key={m.key}><small>{w.t(m.en,m.fr)}</small><strong>{w.fmt(w.read(w.current,m.key),m.unit)}</strong><small>{w.read(w.current,m.key)===null?w.t("Unavailable","Indisponible"):w.period(w.applied.end)+" · "+w.t("Demo","Démo")}</small></article>)}</div>;
}
export default function FinancialPerformance({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t,first,current}=w;
  const cagr=first?.revenue!=null&&current?.revenue!=null&&first.revenue>0&&current.revenue>0&&current.year>first.year?(Math.pow(current.revenue/first.revenue,1/(current.year-first.year))-1)*100:null;
  return <><section className="hist-card"><div className="hist-header"><div><h2>{t("Financial performance","Performance financière")}</h2><p>{t("Income statement and cash generation (M MAD).","Compte de résultat et génération de trésorerie (M MAD).")}</p></div><span className="hist-badge">{t("Revenue CAGR","TCAM du CA")}: {w.fmt(cagr,"percent",true)}</span></div></section><MetricCards workspace={w} metrics={performanceMetrics}/><HistoricalChart workspace={w} title={t("Performance trend","Tendance de performance")} description={t("Annual amounts in millions of MAD.","Montants annuels en millions de MAD.")} series={performanceSeries}/><MetricTable workspace={w} metrics={performanceMetrics} title={t("Historical income statement","Compte de résultat historique")}/></>;
}
