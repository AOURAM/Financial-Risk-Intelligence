import { difference, growth, performanceMetrics, positionMetrics, ratioMetrics, cashMetrics } from "../historicalAnalysis.data";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import type { MetricDefinition } from "../historicalAnalysis.types";
export default function PeriodComparison({workspace:w}:{workspace:HistoricalWorkspace}){
  const groups:[string,MetricDefinition[]][]=[
    [w.t("Financial performance","Performance financière"),performanceMetrics],
    [w.t("Financial position","Situation financière"),positionMetrics],
    [w.t("Ratios and margins","Ratios et marges"),ratioMetrics],
    [w.t("Other cash flow indicators","Autres indicateurs de flux"),cashMetrics.filter(m=>!["operatingCashFlow","cash"].includes(m.key))]
  ];
  return <section className="hist-card"><h2>{w.t("Period comparison","Comparaison des périodes")}</h2>
    <p>{w.period(w.baselineYear)} → {w.period(w.applied.end)} · {w.t("Use the comparison filters to select a different baseline.","Utilisez les filtres pour sélectionner une autre période de référence.")}</p>
    <div className="hist-table-wrap"><table><thead><tr><th>{w.t("Financial indicator","Indicateur financier")}</th><th>{w.period(w.baselineYear)}</th><th>{w.period(w.applied.end)}</th><th>{w.t("Absolute change","Variation absolue")}</th><th>{w.t("% change","Variation %")}</th><th>{w.t("Evidence","Données")}</th></tr></thead>
    <tbody>{groups.map(([title,metrics])=><ComparisonGroup key={title} title={title} metrics={metrics} workspace={w}/>)}</tbody></table></div>
    <small>{w.t("Percentage changes are unavailable for non-positive baselines and for ratios or margins. Margin differences are percentage points.","Les variations en pourcentage sont indisponibles pour les bases non positives et pour les ratios ou marges. Les écarts de marge sont en points de pourcentage.")}</small>
  </section>;
}
function ComparisonGroup({title,metrics,workspace:w}:{title:string;metrics:MetricDefinition[];workspace:HistoricalWorkspace}){
  return <><tr className="hist-group"><th colSpan={6}>{title}</th></tr>{metrics.map(m=>{
    const a=w.read(w.current,m.key),b=w.read(w.previous,m.key),diff=difference(a,b);
    const formatted=w.fmt(diff,m.unit,true);
    return <tr key={m.key}><th scope="row">{w.t(m.en,m.fr)}</th><td>{w.fmt(b,m.unit)}</td><td>{w.fmt(a,m.unit)}</td><td>{m.unit==="percent"?formatted.replace("%",w.t(" pp"," pt")):formatted}</td><td>{m.unit==="money"?w.fmt(growth(a,b),"percent",true):"—"}</td><td><span className={"hist-badge "+(diff===null?"hist-missing":"")}>{diff===null?w.t("Unavailable","Indisponible"):w.t("Demo","Démo")}</span></td></tr>;
  })}</>;
}
