import {sampleCompany} from "../dashboard/dashboardData";
import type {Language,DashboardMode} from "../dashboard/dashboardData";
import {getHistory,years} from "../historical-analysis/historicalAnalysis.data";
import {getFacts,indicators,coreIndicatorIds,calculateIndicator} from "../diagnostics/financial-health/financialHealthData";
import {getCreditFacts,creditIndicators,coreCreditIds,calculateCreditIndicator} from "../diagnostics/credit-risk/creditRiskData";
import {cashIndicators,getCashFacts,evaluateCashIndicator} from "../diagnostics/cash-flow/cashFlowData";
import {bankruptcyIndicators,getBankruptcyFacts} from "../diagnostics/bankruptcy-risk/bankruptcy-risk.data";
import {calculate,newScenario,drivers,presets} from "../simulator/simulatorData";
import {demoContracts,scenarioTerms,assess} from "../contract-risk/contractRiskData";
import type {Config,Label,ReportRow,ReportSection,SectionId,Snapshot,TemplateId} from "./reports.types";
export const pick=(l:Language,label:Label)=>label[l==="en"?0:1];
export const sectionNames:Record<SectionId,Label>={
summary:["Executive financial summary","Synthèse financière"],health:["Financial health","Santé financière"],credit:["Credit risk","Risque de crédit"],fraud:["Fraud & anomaly review","Fraude et anomalies"],cash:["Cash flow intelligence","Analyse de trésorerie"],bankruptcy:["Bankruptcy risk","Risque de faillite"],history:["Historical analysis","Analyse historique"],simulation:["Scenario simulation","Simulation financière"],contract:["Preventive contract risk","Risque contractuel préventif"],method:["Methodology & evidence","Méthodologie et preuves"]};
export const diagnostics:SectionId[]=["health","credit","fraud","cash","bankruptcy"];
export const sectionIds=Object.keys(sectionNames) as SectionId[];
export const templates:{id:TemplateId;name:Label;description:Label;sections:SectionId[]}[]=[
{id:"summary",name:["Executive Financial Summary","Synthèse financière exécutive"],description:["Key figures, plain-language observations and limitations.","Indicateurs, observations et limites."],sections:["summary","method"]},
{id:"comprehensive",name:["Comprehensive Financial Risk Report","Rapport complet des risques financiers"],description:["Five independent diagnostics and historical context.","Cinq diagnostics indépendants et historique."],sections:["summary",...diagnostics,"history","method"]},
...diagnostics.map(id=>({id,name:[sectionNames[id][0]+" Report","Rapport · "+sectionNames[id][1]] as Label,description:["Indicators, available evidence and missing inputs.","Indicateurs, preuves disponibles et données manquantes."] as Label,sections:[id,"method"] as SectionId[]})),
{id:"history",name:["Historical Financial Analysis","Analyse financière historique"],description:["Comparable annual figures and missing periods.","Données annuelles comparables et périodes manquantes."],sections:["history","method"]},
{id:"simulation",name:["Financial Scenario Simulation","Simulation de scénarios financiers"],description:["Illustrative scenario inputs and results; not actual records.","Hypothèses et résultats illustratifs, hors comptes réels."],sections:["simulation","method"]},
{id:"contract",name:["Preventive Contract Risk Report","Rapport de risque contractuel préventif"],description:["Contract cash schedule, financing need and term alternatives.","Échéancier, financement et variantes des conditions."],sections:["contract","method"]},
{id:"custom",name:["Custom Financial Report","Rapport financier personnalisé"],description:["Choose sections from the available modules.","Choisissez les sections parmi les modules."],sections:["summary","method"]}];
export function defaultConfig(id:TemplateId,language:Language):Config{
 const t=templates.find(x=>x.id===id)!;
 return {template:id,title:pick(language,t.name),year:"2025",language,sections:[...t.sections],format:"pdf",charts:true,contractId:"CTR-2026-041"};
}
export function buildSections(config:Config,mode:DashboardMode,companyId:string):ReportSection[]{
 const m=companyId==="demo-atlas"?mode:"empty",l=config.language,t=(en:string,fr:string)=>l==="en"?en:fr;
 const y=config.year,history=getHistory(m,companyId),h=history.find(r=>String(r.year)===y);
 const facts=getFacts(y,m),source=t("Fictional financial statement inputs","Données comptables fictives"),calc=t("Calculated from fictional inputs","Calculé à partir de données fictives"),hyp=t("Hypothetical demo inputs / results","Hypothèses / résultats fictifs");
 const rows=(label:Label,value:ReportRow["value"]|undefined,unit="M MAD",s=source,period=y):ReportRow=>({label:pick(l,label),value:value??null,unit,source:s,period});
 const unit=(u:string)=>u==="money"||u==="currency"?"M MAD":u==="ratio"?"×":u==="percent"?"%":u;
 const status=(r:ReportRow[])=>r.every(x=>x.value===null)||!r.length?"unavailable":r.some(x=>x.value===null)?"partial":"available";
 const section=(id:SectionId,kind:ReportSection["kind"],r:ReportRow[],notes:string[],override?:ReportSection["status"]):ReportSection=>({id,title:pick(l,sectionNames[id]),kind,rows:r,notes,status:override??status(r)});
 return config.sections.map(id=>{
  switch(id){
   case "summary": return section(id,"reference",[
     rows(["Revenue","Chiffre d’affaires"],h?.revenue),rows(["Net profit","Résultat net"],h?.netProfit),rows(["Cash","Trésorerie"],h?.cash),rows(["Operating cash flow","Flux opérationnels"],h?.operatingCashFlow),rows(["Equity","Capitaux propres"],h?.equity),rows(["Net margin","Marge nette"],h?.netMargin,"%",calc)
   ],[t("Review profitability and liquidity together. Missing figures are not zeros; this overview does not establish financial safety.","Examiner conjointement rentabilité et liquidité. Les données manquantes ne sont pas des zéros ; cette synthèse ne garantit pas la sécurité financière.")]);
   case "health":return section(id,"calculated",indicators.filter(i=>coreIndicatorIds.includes(i.id)).map(i=>rows([i.label.en,i.label.fr],calculateIndicator(i,facts),unit(i.unit),calc)),[t("Core ratios require their individual inputs. No composite score is inferred.","Chaque ratio exige ses propres données. Aucun score global n’est déduit.")]);
   case "credit":return section(id,"calculated",creditIndicators.filter(i=>coreCreditIds.includes(i.id)).map(i=>rows([i.label.en,i.label.fr],calculateCreditIndicator(i,getCreditFacts(y,m,false)),unit(i.unit),calc)),[t("Debt service and interest coverage require a compatible schedule and verified earnings inputs; no credit decision or covenant compliance asserted.","Le service de la dette et la couverture des intérêts exigent un échéancier compatible et des résultats vérifiés ; aucune décision de crédit ni conformité aux clauses n’est affirmée.")]);
   case "fraud":return section(id,"disclosure",[rows(["Transaction-level tests","Tests transactionnels"],null,"",t("General ledger not connected","Grand livre non connecté"))],[t("No transaction test has been executed for this report. Missing ledger evidence does not establish fraud or its absence.","Aucun test transactionnel n’a été exécuté pour ce rapport. L’absence de grand livre ne prouve ni fraude ni absence de fraude.")],"unavailable");
   case "cash":return section(id,"calculated",cashIndicators.slice(0,12).map(i=>rows([i.label.en,i.label.fr],evaluateCashIndicator(i,getCashFacts(y,m,false)),unit(i.unit),calc)),[t("No dated cash forecast is attached. Additional cash movements need qualifying evidence.","Aucune prévision datée n’est jointe. Les flux complémentaires nécessitent des justificatifs.")]);
   case "bankruptcy":return section(id,"calculated",bankruptcyIndicators.slice(0,12).map(i=>rows([i.label.en,i.label.fr],i.calculate(y==="2025"?getBankruptcyFacts(m):{}),unit(i.unit),calc)),[t("Descriptive financial ratios only. No Altman score, default probability or guarantee of survival.","Ratios descriptifs uniquement. Aucun score Altman, probabilité de défaut ni garantie de survie.")]);
   case "history":return section(id,"reference",history.filter(r=>r.year<=Number(y)).flatMap(r=>[
      rows(["Revenue","Chiffre d’affaires"],r.revenue,"M MAD",source,String(r.year)),rows(["Net profit","Résultat net"],r.netProfit,"M MAD",source,String(r.year)),rows(["Operating cash flow","Flux opérationnels"],r.operatingCashFlow,"M MAD",source,String(r.year))
   ]),[t("Annual fictional series. Unavailable historical fields are not interpolated.","Série annuelle fictive. Les données historiques manquantes ne sont pas interpolées.")]);
   case "simulation":{
     const scenario=newScenario("health",1,"Growth");
     Object.assign(scenario.values,presets.find(p=>p[0]==="growth")?.[2].health);
     const result=calculate("health",scenario,y==="2025"?m:"empty");
     return section(id,"hypothetical",m!=="empty"&&y==="2025"?[
       ...drivers.health.filter(d=>m==="full"||!d.full).map(d=>rows(d.label,scenario.values[d.id],"",hyp)),
       ...result.metrics.flatMap(i=>[rows([i.label[0]+" (baseline)",i.label[1]+" (référence)"],i.baseline,unit(i.unit),source),rows(i.label,i.value,unit(i.unit),hyp)])
     ]:[],[t("Built-in Growth preset, not a saved user simulation. Illustrative annual bridge, not a forecast.","Scénario Croissance intégré, pas une simulation utilisateur enregistrée. Illustration annuelle, pas une prévision."),...result.notes.map(n=>pick(l,n))],result.error?"unavailable":m==="partial"?"partial":undefined);
   }
   case "contract":{
     const c=y==="2025"&&m!=="empty"?demoContracts(m==="partial").find(c=>c.id===config.contractId):undefined;
     if(!c)return section(id,"hypothetical",[],[t("Select a qualifying FY2025 demo contract.","Sélectionnez un contrat démo admissible de 2025.")],"unavailable");
     const a=assess(c,scenarioTerms(c)[0],h?.cash??null);
     const result=[rows(["Contract","Contrat"],c.id+" · "+c.name,"",hyp),rows(["Counterparty","Contrepartie"],c.customer,"",hyp),rows(["Start","Début"],c.start,"",hyp),rows(["End","Fin"],c.end,"",hyp),rows(["Advance","Avance"],c.advance,"%",hyp),rows(["Customer terms","Délai client"],c.customerDays,t("days","jours"),hyp),rows(["Supplier terms","Délai fournisseur"],c.supplierDays,t("days","jours"),hyp),rows(["Retention","Retenue"],c.retention,"%",hyp),rows(["Contract value","Valeur du contrat"],a.value,"M MAD",hyp),rows(["Estimated expenses","Charges estimées"],a.cost,"M MAD",hyp),rows(["Pre-tax profit","Résultat avant impôt"],a.profit,"M MAD",hyp),rows(["Margin","Marge"],a.margin,"%",hyp),rows(["Peak financing need","Besoin maximal de financement"],a.gap,"M MAD",hyp),rows(["Lowest static cash overlay","Trésorerie statique minimale"],a.companyLowest,"M MAD",hyp),rows(["Financing trough date","Date du besoin maximal"],a.trough,"",hyp)];
     if(a.validSchedule)scenarioTerms(c).slice(1).forEach(term=>{const r=assess(c,term,h?.cash??null);result.push(rows([term.name+" — advance",term.name+" — avance"],term.advance,"%",hyp),rows([term.name+" — customer days",term.name+" — délai client"],term.customerDays,t("days","jours"),hyp),rows([term.name+" — supplier days",term.name+" — délai fournisseur"],term.supplierDays,t("days","jours"),hyp),rows([term.name+" — retention",term.name+" — retenue"],term.retention,"%",hyp),rows([term.name+" — delay",term.name+" — retard"],term.delay,t("days","jours"),hyp),rows([term.name+" — cost change",term.name+" — variation coûts"],term.costShock,"%",hyp),rows([term.name+" — price change",term.name+" — variation prix"],term.priceShock,"%",hyp),rows([term.name+" — financing need",term.name+" — besoin financement"],r.gap,"M MAD",hyp));});
     return section(id,"hypothetical",result,[t("Built-in fictional contract only, not imported or edited user contracts. Static company cash overlay is not a company-wide forecast or legal review.","Contrat fictif intégré uniquement. La superposition statique de trésorerie n’est ni une prévision globale ni une revue juridique."),...a.missing.map(n=>pick(l,n))],!a.validSchedule?"partial":undefined);
   }
   case "method":return section(id,"disclosure",[],[t("Demonstration only. Source: shared FRI fictional fixtures and calculation functions. Figures are in millions of MAD unless specified. No audited statements or real uploaded documents are connected.","Démonstration uniquement. Source : données fictives et fonctions de calcul FRI. Montants en millions de MAD sauf indication. Aucun état audité ni document réel connecté."),t("No overall risk score. Missing inputs remain unavailable. Hypothetical outputs are isolated from fictional historical references. Snapshot is a local copy, not a server audit trail.","Aucun score global. Les données manquantes restent indisponibles. Les hypothèses sont séparées des références historiques fictives. Copie locale, sans piste d’audit serveur.")],"available");
  }
 });
}
export function makeSnapshot(config:Config,mode:DashboardMode,companyId:string):Snapshot{
 if(companyId!=="demo-atlas"||mode==="empty")throw Error("No report data connected");
 const sections=buildSections(config,mode,companyId);
 return {id:"FRI-"+(globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),createdAt:new Date().toISOString(),companyId,company:sampleCompany.name,currency:sampleCompany.currency,framework:sampleCompany.framework,mode,config:{...config,sections:[...config.sections]},sections,archived:false};
}
export {years,demoContracts};
