import { Download } from "lucide-react";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import type { HistoryMode } from "../historicalAnalysis.types";
export default function HistoricalHeader({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t,company,mode}=w;
  const states:[HistoryMode,string,string][]=[["full","Full history (demo)","Historique complet (démo)"],["partial","Partial history","Historique partiel"],["empty","My workspace","Mon espace"]];
  const metadata=[
    [t("Selected company","Entreprise sélectionnée"),company?.legalName||"—"],
    [t("Accounting framework","Référentiel comptable"),company?.framework||"—"],
    [t("Reporting currency","Devise de reporting"),company?.currency||"—"],
    [t("Reporting scope","Périmètre"),company?.scope==="individual"?t("Individual statements","Comptes individuels"):company?.scope||"—"],
    [t("Available periods","Périodes disponibles"),w.annual.length? w.annual.map(r=>r.year).join(" · "):"—"]
  ];
  return <>
    <div className="hist-context"><span>{t("Workspace / Analysis / Historical analysis","Espace / Analyse / Analyse historique")}</span>
    {mode!=="empty"&&<span className="hist-badge">{t("Fictional demonstration data","Données fictives de démonstration")}</span>}
    <div className="hist-modes">{states.map(([id,en,fr])=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>w.changeMode(id)}>{t(en,fr)}</button>)}</div></div>
    <section className="hist-card">
      <div className="hist-header"><div><h1>{t("Historical analysis","Analyse historique")}</h1><p>{t("Track financial performance, compare reporting periods and understand how your company's financial position evolves.","Suivez la performance financière, comparez les exercices et observez l'évolution de votre situation financière.")}</p></div>
      <button className="hist-gold" type="button" disabled={!w.hasData} onClick={w.exportCsv}><Download size={16}/>{t("Export CSV","Exporter CSV")}</button></div>
      <div className="hist-metadata">{metadata.map(([label,value])=><div key={label}><small>{label}</small><strong>{value}</strong></div>)}</div>
    </section>
  </>;
}
