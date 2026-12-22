import { Link } from "react-router-dom";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
import { difference, growth } from "../historicalAnalysis.data";
export default function HistoricalObservations({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t,current,previous}=w;
  const list=[
    {label:t("Cash balance movement","Variation de la trésorerie"),a:current?.cash??null,b:previous?.cash??null,unit:"money" as const,path:"cash-flow",source:t("Balance sheet","Bilan")},
    {label:t("Revenue growth","Croissance du CA"),a:current?.revenue??null,b:previous?.revenue??null,unit:"money" as const,path:"financial-health",source:t("Income statement","Compte de résultat")},
    {label:t("Net margin change","Variation de la marge nette"),a:current?.netMargin??null,b:previous?.netMargin??null,unit:"percent" as const,path:"financial-health",source:t("Income statement","Compte de résultat")},
    {label:t("Debt-to-equity movement","Variation de l'endettement"),a:current?.debtEquity??null,b:previous?.debtEquity??null,unit:"ratio" as const,path:"credit-risk",source:t("Balance sheet and debt schedule","Bilan et échéancier de dette")}
  ];
  const supported=list.filter(x=>x.a!==null&&x.b!==null);
  return <section className="hist-card"><h2>{t("Historical observations","Observations historiques")}</h2><p>{t("Observed changes only — no unsupported explanations or risk conclusions.","Variations observées uniquement, sans explications ou conclusions non étayées.")}</p>
    {supported.length?<div className="hist-observations">{supported.map(x=><article key={x.label}><strong>{x.label}</strong><small>{w.period(w.baselineYear)} → {w.period(w.applied.end)}</small><p>{w.fmt(x.b,x.unit)} → {w.fmt(x.a,x.unit)} · {x.unit==="money"?w.fmt(growth(x.a,x.b),"percent",true):w.fmt(difference(x.a,x.b),x.unit,true).replace("%",t(" pp"," pt"))}</p><small>{x.source} · {t("fictional data","données fictives")}</small><Link className="hist-link" to={"/diagnostics/"+x.path+"?preview="+w.mode}>{t("Open diagnostic","Ouvrir le diagnostic")} →</Link></article>)}</div>:<p>{t("No comparable observations available.","Aucune observation comparable disponible.")}</p>}
  </section>;
}
