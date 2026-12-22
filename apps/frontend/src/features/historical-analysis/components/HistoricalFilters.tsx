import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import { years } from "../historicalAnalysis.data";
import type { Comparison } from "../historicalAnalysis.types";
export default function HistoricalFilters({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t,draft,setDraft}=w;
  return <form className="hist-card hist-filters" onSubmit={e=>{e.preventDefault();w.apply();}}>
    <div className="hist-filter-grid">
      <label>{t("Company","Entreprise")}<select value={draft.companyId} onChange={e=>setDraft({...draft,companyId:e.target.value})}>
        {!w.options.length&&<option value="">{t("No company","Aucune entreprise")}</option>}
        {w.options.map(c=><option key={c.id} value={c.id}>{c.legalName}</option>)}
      </select></label>
      <label>{t("Frequency","Fréquence")}<select value="annual" onChange={()=>{}}><option value="annual">{t("Annual","Annuelle")}</option><option disabled>{t("Quarterly — unavailable","Trimestrielle — indisponible")}</option><option disabled>{t("Monthly — unavailable","Mensuelle — indisponible")}</option></select></label>
      <label>{t("Start period","Début")}<select value={draft.start} onChange={e=>setDraft({...draft,start:Number(e.target.value)})}>{years.map(y=><option key={y} value={y}>{w.period(y)}</option>)}</select></label>
      <label>{t("End period","Fin")}<select value={draft.end} onChange={e=>setDraft({...draft,end:Number(e.target.value)})}>{years.map(y=><option key={y} value={y}>{w.period(y)}</option>)}</select></label>
      <label>{t("Comparison mode","Mode de comparaison")}<select value={draft.comparison} onChange={e=>setDraft({...draft,comparison:e.target.value as Comparison})}><option value="previous">{t("Previous period","Période précédente")}</option><option value="year">{t("Previous year","Année précédente")}</option><option value="custom">{t("Custom comparison","Comparaison personnalisée")}</option></select></label>
      {draft.comparison==="custom"&&<label>{t("Baseline period","Période de référence")}<select value={draft.baseline} onChange={e=>setDraft({...draft,baseline:Number(e.target.value)})}>{years.map(y=><option key={y} value={y}>{w.period(y)}</option>)}</select></label>}
    </div>
    <div className="hist-actions"><button type="submit" className="hist-primary">{t("Apply filters","Appliquer")}</button><button type="button" className="hist-secondary" onClick={w.reset}>{t("Reset","Réinitialiser")}</button></div>
    {w.error?<p className="hist-error" role="alert">{w.error}</p>:<small>{t("Comparisons are restricted to annual periods from the same company, currency and reporting scope. Other frequencies require source records.","Les comparaisons sont limitées aux exercices de la même entreprise, devise et périmètre. Les autres fréquences nécessitent des données sources.")}</small>}
  </form>;
}
