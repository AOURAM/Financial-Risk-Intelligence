import { Link } from "react-router-dom";
import type { HistoricalWorkspace } from "../useHistoricalWorkspace";
const diagnostics=[
  ["financial-health","Financial Health","Santé financière"],
  ["credit-risk","Credit Risk","Risque de crédit"],
  ["fraud-detection","Fraud & Anomaly Review","Fraude et anomalies"],
  ["cash-flow","Cash Flow Intelligence","Analyse des flux"],
  ["bankruptcy-risk","Bankruptcy Risk","Risque de défaillance"]
];
export default function RiskEvolution({workspace:w}:{workspace:HistoricalWorkspace}){
  return <section className="hist-card"><h2>{w.t("Risk evolution across FRI diagnostics","Évolution des risques par diagnostic")}</h2>
    <p>{w.t("No saved historical diagnostic runs exist in the frontend. Results are not fabricated from aggregate financial indicators.","Aucun historique d'exécution des diagnostics n'est enregistré dans le frontend. Aucun résultat n'est inventé à partir des agrégats financiers.")}</p>
    <div className="hist-table-wrap"><table><thead><tr><th>{w.t("Diagnostic","Diagnostic")}</th>{w.rows.map(r=><th key={r.year}>{w.period(r.year)}</th>)}<th>{w.t("Action","Action")}</th></tr></thead><tbody>
    {diagnostics.map(([path,en,fr])=><tr key={path}><th scope="row">{w.t(en,fr)}</th>{w.rows.map(r=><td key={r.year}><span className="hist-badge">{w.t("Not recorded","Non enregistré")}</span></td>)}<td><Link className="hist-link" to={"/diagnostics/"+path+(w.mode==="empty"?"":"?preview="+w.mode)}>{w.t("Open diagnostic","Ouvrir le diagnostic")} →</Link></td></tr>)}
    </tbody></table></div><p>{w.t("Historical assessments will require stored run dates, period, evidence quality and methodology versions. Anomaly review is not proof of fraud.","Les évaluations historiques nécessiteront les dates d'exécution, périodes, qualité des preuves et versions méthodologiques. Une anomalie n'est pas une preuve de fraude.")}</p>
  </section>;
}
