import { sampleFinancials as f, performance } from "../dashboard/dashboardData";
import type { Driver, Module, Mode, Scenario, Metric, Result, Label, Unit, Week } from "./simulator.types";

export const modules:[Module,Label][]=[
 ["health",["Financial Health","Santé financière"]],["credit",["Credit Risk","Risque de crédit"]],
 ["fraud",["Fraud & Anomaly Review","Fraude et anomalies"]],["cash",["Cash Flow Intelligence","Trésorerie"]],
 ["bankruptcy",["Bankruptcy Risk","Risque de faillite"]]
];
const d=(id:string,en:string,fr:string,min:number,max:number,step:number,initial:number,full=false):Driver=>({id,label:[en,fr],min,max,step,initial,full});
export const drivers:Record<Module,Driver[]>={
 health:[d("revenue","Revenue change (%)","Variation du chiffre d’affaires (%)",-60,60,1,10),d("cost","Operating expense change (%)","Variation des charges (%)",-40,50,1,7),d("other","Additional tax / other expense (M MAD)","Impôt / autres charges supplémentaires (M MAD)",0,30,.1,0),d("receivables","Cash moved to receivables (M MAD)","Trésorerie transférée aux créances (M MAD)",0,20,.1,0,true),d("inventory","Cash moved to inventory (M MAD)","Trésorerie transférée aux stocks (M MAD)",0,20,.1,0,true),d("payables","Additional operating payables (M MAD)","Dettes d’exploitation supplémentaires (M MAD)",0,20,.1,0,true),d("debt","Long-term debt change (M MAD)","Variation dette à long terme (M MAD)",-10,30,.1,0,true),d("equity","New equity cash contribution (M MAD)","Apport en numéraire (M MAD)",0,30,.1,0,true)],
 credit:[d("loan","New loan (M MAD)","Nouvel emprunt (M MAD)",0,50,.1,18),d("rate","Annual rate (%)","Taux annuel (%)",0,25,.25,6.25),d("years","Term (years)","Durée (années)",1,15,1,5),d("frequency","Payments per year","Paiements par an",1,12,1,4),d("structure","Repayment structure","Structure de remboursement",0,1,1,0),d("early","Extra principal at end of year 1 (%)","Capital remboursé en plus fin an 1 (%)",0,100,5,0)],
 fraud:[d("duplicates","Synthetic duplicate cases","Cas synthétiques de doublons",0,100,1,30),d("reconciliation","Synthetic reconciliation exceptions","Écarts de rapprochement synthétiques",0,100,1,35),d("approval","Synthetic missing approvals","Approbations manquantes synthétiques",0,100,1,20),d("coverage","Complete test evidence (%)","Justificatifs de test complets (%)",0,100,1,92)],
 cash:[d("delay","Collection delay (weeks)","Retard d’encaissement (semaines)",0,8,1,2),d("buffer","Minimum cash buffer (M MAD)","Réserve minimale (M MAD)",0,50,.5,8)],
 bankruptcy:[d("revenue","Revenue change (%)","Variation du chiffre d’affaires (%)",-70,0,1,-22),d("cost","Operating expense increase (%)","Hausse des charges (%)",0,50,1,9),d("interest","Extra annual interest (basis points)","Intérêts annuels supplémentaires (points de base)",0,1000,25,300,true),d("loss","One-off cash expense (M MAD)","Charge exceptionnelle décaissée (M MAD)",0,30,.1,0,true),d("payables","Additional operating payables (M MAD)","Dettes d’exploitation supplémentaires (M MAD)",0,30,.1,0,true),d("burn","Assumed future monthly cash burn (M MAD)","Consommation mensuelle future supposée (M MAD)",0,10,.1,2,true)]
};
export const presets:[string,Label,Partial<Record<Module,Record<string,number>>>][]=[
 ["custom",["Custom","Personnalisé"],{}],
 ["growth",["Growth","Croissance"],{health:{revenue:10,cost:7,equity:5,debt:-5}}],
 ["cost",["Cost pressure","Pression des coûts"],{health:{revenue:0,cost:10}}],
 ["liquidity",["Liquidity stress","Tension de liquidité"],{health:{revenue:-5,cost:5,receivables:10,inventory:5},cash:{delay:4}}],
 ["financing",["Financing","Financement"],{health:{revenue:0,cost:0,debt:10},credit:{loan:18,rate:6.25,years:5}}],
 ["adverse",["Combined adverse","Scénario défavorable"],{health:{revenue:-22,cost:9},bankruptcy:{revenue:-22,cost:9,interest:300,loss:5,payables:14}}]
];
export function newScenario(module:Module,id:number,name:string):Scenario{
 const values=Object.fromEntries(drivers[module].map(x=>[x.id,x.initial]));
 const weeks:Week[]=Array.from({length:13},(_,i)=>({receipts:2.6,payments:1.7,committed:.5,capex:i===6?5:0,financing:0,repayment:0}));
 return {id,name,values,weeks,start:"2026-01-05",ready:false};
}
export const ratio=(a:number|null,b:number|null,scale=1)=>a!==null&&b!==null&&b>0?a/b*scale:null;
const m=(id:string,en:string,fr:string,unit:Unit,baseline:number|null,value:number|null):Metric=>({id,label:[en,fr],unit,baseline,value});
const expense=performance.find(p=>p.year==="2025")!.expenses;
const unavailable:Label=["No qualified baseline for this company.","Aucune référence admissible pour cette entreprise."];
const moneyChart=(metrics:Metric[])=>metrics.filter(x=>x.unit==="money").map(x=>({label:x.id,baseline:x.baseline,simulated:x.value}));
export function calculate(module:Module,s:Scenario,mode:Mode):Result{
 const result:Result={metrics:[],chart:[],notes:[],chartTitle:["Baseline vs. simulated (M MAD)","Référence et simulation (M MAD)"]};
 if(mode==="empty")return {...result,error:unavailable};
 const full=mode==="full",v=(id:string)=>s.values[id]??0;
 if(drivers[module].some(x=>!Number.isFinite(v(x.id))||v(x.id)<x.min||v(x.id)>x.max))return {...result,error:["Check scenario input limits.","Vérifiez les limites des paramètres."]};
 if(module==="health"||module==="bankruptcy"){
  const health=module==="health";
  const revenue=f.revenue*(1+v("revenue")/100),cost=expense*(1+v("cost")/100);
  if(!full){
   result.metrics=[m("revenue","Revenue","Chiffre d’affaires","money",f.revenue,revenue),m("profit","Net profit","Résultat net","money",f.netProfit,null),m("margin","Net profit margin","Marge nette","percent",ratio(f.netProfit,f.revenue,100),null),m("current","Current ratio","Liquidité générale","ratio",null,null)];
   result.chart=moneyChart(result.metrics);
   result.notes=[["Only revenue and historical net profit are available in partial mode. Cost, balance and cash assumptions cannot support a profit or liquidity projection.","Seuls le chiffre d’affaires et le résultat net historiques sont disponibles. Les coûts, le bilan et les flux manquants empêchent de projeter résultat et liquidité."]];return result;
  }
  const delta=revenue-f.revenue-(cost-expense)-(health?v("other"):0)-(full&&!health?f.interestBearingDebt*v("interest")/10000+v("loss"):0);
  const profit=f.netProfit+delta, debtDelta=full&&health?v("debt"):0,capital=full&&health?v("equity"):0,payables=full?v("payables"):0;
  const transfer=full&&health?v("receivables")+v("inventory"):0;
  const cash=f.cash+delta+debtDelta+capital+payables-transfer, ca=f.currentAssets+delta+debtDelta+capital+payables,cl=f.currentLiabilities+payables,equity=f.equity+delta+capital,debt=f.interestBearingDebt+debtDelta;
  const assets=f.assets+ca-f.currentAssets,liabilities=f.liabilities+debtDelta+payables;
  const valid=full&&cash>=0&&ca>=0&&debt>=0&&Math.abs(assets-liabilities-equity)<1e-7;
  const available=(x:number)=>valid?x:null,base=(x:number)=>full?x:null;
  result.metrics=[
   m("profit","Net profit","Résultat net","money",f.netProfit,profit),m("margin","Net profit margin","Marge nette","percent",ratio(f.netProfit,f.revenue,100),ratio(profit,revenue,100)),
   m("current","Current ratio","Liquidité générale","ratio",ratio(base(f.currentAssets),base(f.currentLiabilities)),ratio(available(ca),available(cl))),
   m("leverage","Debt / equity","Dette / capitaux propres","ratio",ratio(base(f.interestBearingDebt),base(f.equity)),ratio(available(debt),available(equity))),
   m("revenue","Revenue","Chiffre d’affaires","money",f.revenue,revenue),m("expenses","Operating expenses","Charges d’exploitation","money",expense,cost),
   m("cash","Cash","Trésorerie","money",base(f.cash),available(cash)),m("equity","Equity","Capitaux propres","money",base(f.equity),available(equity))
  ];
  if(full&&cash<0)result.metrics.push(m("funding","Unfunded cash gap","Besoin de financement non couvert","money",0,-cash));
  if(!health)result.metrics.push(m("runway","Assumed cash runway","Autonomie de trésorerie supposée","months",null,ratio(available(cash),full?v("burn"):null)));
  result.chart=moneyChart(result.metrics.filter(m=>["revenue","expenses","profit","cash","equity"].includes(m.id)));
  if(full&&!valid)result.notes.push(["Balance scenario withheld: cash would be negative or balances inconsistent. Specify funding before interpreting liquidity.","Bilan simulé non disponible : trésorerie négative ou bilan incohérent. Précisez le financement."]);
  result.notes.push(["Illustrative annual bridge: incremental revenue and expense settle in cash; all other baseline items stay constant unless explicitly adjusted. No tax rate inferred. Debt change is assumed long-term; new payables retain cash, and receivable/inventory transfers move cash within current assets.","Simulation annuelle illustrative : variations des produits et charges décaissées/encaissées ; autres postes constants sauf ajustement. Aucun taux fiscal implicite. Dette supposée à long terme ; nouvelles dettes d’exploitation préservent la trésorerie ; transferts vers créances/stocks dans les actifs courants."]);
  if(!health)result.notes.push(["Interest shock assumes all baseline financial debt reprices for one year. Runway uses an independent assumed monthly burn, not a prediction. No bankruptcy probability.","Le choc de taux suppose une révision annuelle de toute la dette financière. Autonomie selon une consommation mensuelle supposée, pas une prévision. Aucune probabilité de faillite."]);
  return result;
 }
 if(module==="credit"){
  const n=v("frequency"),years=v("years"),principal=v("loan"),r=v("rate")/100/n,b=principal,bullet=v("structure")===1;
  if(![1,2,4,12].includes(n)||!Number.isInteger(years)||![0,1].includes(v("structure")))return {...result,error:["Invalid payment schedule.","Échéancier invalide."]};
  let balance=b; const annual:{principal:number;interest:number;balance:number}[]=Array.from({length:years},()=>({principal:0,interest:0,balance:0}));
  for(let i=1;i<=n*years;i++){
   const interest=balance*r;
   let repay=bullet?(i===n*years?balance:0):Math.min(balance,principal/(n*years));
   if(i===n)repay+=Math.min(balance-repay,(balance-repay)*v("early")/100);
   if(i===n*years)repay=balance;
   balance=Math.max(0,balance-repay); const y=annual[Math.ceil(i/n)-1];y.principal+=repay;y.interest+=interest;y.balance=balance;
  }
  const total=annual.reduce((a,y)=>a+y.interest,0);
  result.metrics=[m("service","Year 1 new loan service","Service nouvel emprunt an 1","money",null,annual[0].principal+annual[0].interest),m("interest","Total new loan interest","Intérêts du nouvel emprunt","money",null,total),m("leverage","Initial debt / equity","Dette / capitaux propres initiale","ratio",full?ratio(f.interestBearingDebt,f.equity):null,full?ratio(f.interestBearingDebt+b,f.equity):null),m("dscr","Combined DSCR","DSCR global","ratio",null,null)];
  result.chartTitle=["Annual loan schedule (M MAD)","Échéancier annuel (M MAD)"];result.series=[["Principal","Capital"],["Interest","Intérêts"]];
  result.chart=annual.map((y,i)=>({label:String(i+1),baseline:y.principal,simulated:y.interest}));
  result.table={headers:[["Year","Année"],["Principal","Capital"],["Interest","Intérêts"],["Total service","Service total"],["Remaining","Restant"]],rows:annual.map((y,i)=>[i+1,y.principal,y.interest,y.principal+y.interest,y.balance])};
  result.notes=[["New facility only; equal principal or interest-only with final balloon, nominal fixed rate, no fees. Combined DSCR and refinancing unavailable without compatible CFADS and existing debt schedules. No credit decision.","Nouvel emprunt uniquement ; capital constant ou intérêts seuls puis remboursement final, taux nominal fixe, hors frais. DSCR global et refinancement indisponibles sans CFADS et échéanciers existants. Aucune décision de crédit."]];return result;
 }
 if(module==="fraud"){
  const kinds=["duplicates","reconciliation","approval"], labels=["Duplicates","Reconciliation","Approval"];
  const tests=kinds.flatMap((kind,k)=>Array.from({length:Math.round(v(kind))},(_,i)=>({kind,k,i,expected:true,evidence:(i+.5)/Math.max(1,v(kind))*100<=v("coverage")})));
  // Isolated synthetic control checks: only test records with evidence can be reviewed. Benign fixtures never contain an exception.
  const benign=Array.from({length:30},(_,i)=>({kind:kinds[i%3],k:i%3,i,expected:false,evidence:true}));
  const fixtures=[...tests,...benign].map(x=>{
   const invoice=x.expected?"INV-SAME":"INV-"+x.i, previous="INV-SAME";
   const book=100, bank=x.expected?95:100, approval=x.expected?null:"APP-"+x.i;
   const exception=x.kind==="duplicates"?invoice===previous:x.kind==="reconciliation"?book!==bank:approval===null;
   return {...x,flag:x.evidence&&exception};
  });
  const detected=fixtures.filter(x=>x.flag&&x.expected).length, falseAlerts=fixtures.filter(x=>x.flag&&!x.expected).length;
  result.metrics=[m("detected","Synthetic detection coverage","Couverture de détection synthétique","percent",null,ratio(detected,tests.length,100)),m("review","Flagged fixtures","Cas signalés","count",null,detected+falseAlerts),m("unreviewed","Missing-evidence tests","Tests sans preuve","count",null,tests.length-detected),m("false","Benign flags","Signalements bénins","count",null,falseAlerts)];
  result.chartTitle=["Synthetic tests by control","Tests synthétiques par contrôle"];result.series=[["Injected","Injectés"],["Flagged","Signalés"]];
  result.chart=kinds.map((kind,i)=>({label:labels[i],baseline:tests.filter(x=>x.kind===kind).length,simulated:fixtures.filter(x=>x.kind===kind&&x.flag).length}));
  result.notes=[["Toy fixtures only: labelled synthetic exceptions with complete evidence trigger deterministic review; 30 benign fixtures are included. This is not a measured real detection model, false-alert estimate, or actual fraud finding.","Jeu de test illustratif uniquement : exceptions synthétiques étiquetées avec preuves complètes déclenchent la revue ; 30 cas bénins inclus. Ce n’est ni une mesure d’un modèle réel, ni une estimation de faux positifs, ni une constatation de fraude."]];return result;
 }
 if(!full)return {...result,error:["Opening cash is missing. A dated forecast cannot be anchored.","Trésorerie initiale manquante. Prévision datée impossible."]};
 if(!s.ready)return {...result,error:["Review the hypothetical weekly schedule, then confirm it to calculate the forecast.","Vérifiez le calendrier hebdomadaire hypothétique puis confirmez-le pour calculer la prévision."]};
 const start=Date.parse(s.start+"T00:00:00Z");
 if(!Number.isFinite(start)||start<Date.parse("2026-01-01T00:00:00Z")||s.weeks.length!==13||!Number.isInteger(v("delay"))||s.weeks.some(w=>Object.values(w).some(x=>!Number.isFinite(x)||x<0||x>1000)))return {...result,error:["Invalid dated cash schedule.","Calendrier de trésorerie invalide."]};
 let cash=f.cash,min=cash,operating=0; const labels:string[]=[];const rows:(string|number)[][]=[];
 const points=[{label:"0",baseline:v("buffer"),simulated:cash}];
 for(let i=0;i<13;i++){
  const w=s.weeks[i],received=i>=v("delay")?s.weeks[i-v("delay")].receipts:0;
  operating+=received-w.payments-w.committed;cash+=received-w.payments-w.committed-w.capex+w.financing-w.repayment;min=Math.min(min,cash);
  const date=new Date(start+i*7*86400000).toISOString().slice(0,10);labels.push(date);
  points.push({label:String(i+1),baseline:v("buffer"),simulated:cash});rows.push([date,received,w.payments,w.committed,w.capex,w.financing,w.repayment,cash]);
 }
 result.metrics=[m("ending","Week 13 ending cash","Trésorerie fin semaine 13","money",f.cash,cash),m("ocf","13-week operating cash change","Variation opérationnelle sur 13 sem.","money",null,operating),m("minimum","Lowest cash balance","Solde minimum","money",f.cash,min),m("gap","Potential buffer shortfall","Écart potentiel à la réserve","money",null,Math.max(0,v("buffer")-min))];
 result.chartTitle=["13-week cash forecast (M MAD)","Prévision de trésorerie sur 13 semaines (M MAD)"];result.series=[["Buffer","Réserve"],["Projected cash","Trésorerie projetée"]];result.chart=points;
 result.table={headers:[["Week start","Début semaine"],["Receipts","Encaissements"],["Est. operating","Charges estimées"],["Committed operating","Charges engagées"],["CapEx","Investissements"],["Financing in","Financement entrant"],["Debt repayment","Remboursement"],["Closing cash","Solde final"]],rows};
 result.notes=[["Opening fictional annual cash is anchored at 24.8M MAD. All dated flows are manually entered hypothetical inputs, not verified commitments; delayed receipts beyond week 13 are excluded. No automatic annualization.","Trésorerie annuelle fictive de départ : 24,8 M MAD. Tous les flux datés sont des hypothèses saisies, non des engagements vérifiés ; encaissements décalés hors horizon exclus. Pas d’annualisation automatique."]];return result;
}
