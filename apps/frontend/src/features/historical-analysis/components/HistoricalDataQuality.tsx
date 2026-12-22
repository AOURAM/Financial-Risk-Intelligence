import { Link } from "react-router-dom";
import { allMetrics } from "../historicalAnalysis.data";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
export default function HistoricalDataQuality({workspace:w}:{workspace:HistoricalWorkspace}){
  const {t}=w;
  const required=[
    {label:t("Income statement","Compte de résultat"),keys:["revenue","netProfit"] as const},
    {label:t("Balance sheet","Bilan"),keys:["assets","liabilities","equity"] as const},
    {label:t("Cash flow statement","Tableau des flux"),keys:["operatingCashFlow","investingCashFlow","financingCashFlow"] as const}
  ];
  const available=w.rows.reduce((n,row)=>n+allMetrics.filter(m=>row[m.key]!==null).length,0);
  return <section className="hist-card"><div className="hist-header"><div><h2>{t("Historical data quality","Qualité des données historiques")}</h2><p>{available} / {w.rows.length*allMetrics.length} {t("available metric-period values in this fictional selection.","valeurs indicateur-période disponibles dans cette sélection fictive.")}</p></div><Link className="hist-secondary" to={w.documentsPath}>{t("Upload documents","Importer des documents")}</Link></div>
    <div className="hist-table-wrap"><table><thead><tr><th>{t("Required evidence","Justificatifs nécessaires")}</th>{w.rows.map(r=><th key={r.year}>{w.period(r.year)}</th>)}</tr></thead><tbody>{required.map(r=><tr key={r.label}><th scope="row">{r.label}</th>{w.rows.map(y=>{const count=r.keys.filter(k=>y[k]!==null).length;return <td key={y.year}><span className={"hist-badge "+(count<r.keys.length?"hist-missing":"")}>{count===0?t("Missing","Manquant"):count===r.keys.length?t("Demo fields","Champs démo"):t("Partial","Partiel")}</span></td>})}</tr>)}</tbody></table></div>
    <small>{t("Coverage indicates populated sample fields, not document verification or audit status.","La couverture indique les champs fictifs renseignés, pas une vérification documentaire ou un audit.")}</small>
  </section>;
}
