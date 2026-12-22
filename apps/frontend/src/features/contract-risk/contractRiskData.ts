import type {Contract,Terms,Assessment,Cost,Label,Event} from "./contractRisk.types";
import {sampleFinancials} from "../dashboard/dashboardData";
const DAY=86400000;
const finite=(x:number|null):x is number=>x!==null&&Number.isFinite(x);
const nonnegative=(x:number|null)=>finite(x)&&x>=0;
const integer=(x:number|null)=>nonnegative(x)&&Number.isInteger(x)&&x!<=3650;
function dateMs(s:string){const x=Date.parse(s+"T00:00:00Z");return Number.isFinite(x)&&new Date(x).toISOString().slice(0,10)===s?x:NaN;}
const costs:Cost[]=[
 {id:1,name:"Materials",label:["Materials","Matériaux"],amount:11.4,day:30,payment:"supplier"},
 {id:2,name:"Labour",label:["Labour","Main-d’œuvre"],amount:5.8,day:150,payment:"immediate"},
 {id:3,name:"Equipment",label:["Equipment","Équipement"],amount:3.2,day:60,payment:"supplier"},
 {id:4,name:"Operations",label:["Operations","Exploitation"],amount:2.1,day:210,payment:"immediate"},
 {id:5,name:"Financing expenses",label:["Financing expenses","Frais financiers"],amount:.65,day:330,payment:"immediate"},
 {id:6,name:"Hypothetical penalty",label:["Hypothetical penalty","Pénalité hypothétique"],amount:.55,day:360,payment:"immediate"}
];
export function blankContract(id:string,currency="MAD",fictional=false):Contract{return {id,name:"",customer:"",value:null,currency,start:"",end:"",advance:null,retention:null,release:null,customerDays:null,supplierDays:null,milestones:[{id:1,name:"",day:null,share:null}],costs:costs.map(c=>({...c,amount:null,day:null})),status:"proposed",fictional};}
const atlas:Contract={id:"CTR-2026-041",name:"Port crane retrofit & telemetry",customer:"Demo Logistics A",value:28.5,currency:"MAD",start:"2026-03-01",end:"2027-02-28",advance:15,retention:10,release:180,customerDays:60,supplierDays:30,milestones:[{id:1,name:"Mechanical delivery",day:150,share:45},{id:2,name:"Commissioning",day:330,share:55}],costs,status:"review",fictional:true};
function scaled(id:string,name:string,customer:string,value:number,scale:number,advance:number):Contract{return {...atlas,id,name,customer,value,advance,retention:5,costs:costs.map(c=>({...c,amount:c.amount!*scale})),milestones:atlas.milestones.map(m=>({...m}))};}
export function demoContracts(partial=false):Contract[]{return partial?[{...atlas,id:"CTR-PARTIAL",name:"Solar mounting framework",customer:"Demo Energy C",value:12.4,costs:costs.map(c=>({...c,amount:null,day:null})),customerDays:null,milestones:[{id:1,name:"Delivery",day:null,share:null}]}]:[atlas,scaled("CTR-2026-038","Automotive press line","Demo Components B",16.2,.55,25),{...atlas,id:"CTR-2026-044",name:"Solar mounting framework",customer:"Demo Energy C",value:12.4,advance:null,costs:costs.map(c=>({...c,amount:null,day:null})),customerDays:90},scaled("CTR-2026-035","Cold-chain conveyors","Demo Distribution D",7.7,.27,20)].map(c=>({...c,costs:c.costs.map(x=>({...x})),milestones:c.milestones.map(x=>({...x}))}));}
export function scenarioTerms(c:Contract):Terms[]{const a={name:"Scenario A",advance:c.advance,retention:c.retention,customerDays:c.customerDays,supplierDays:c.supplierDays,delay:0,costShock:0,priceShock:0};return [a,{...a,name:"Scenario B",advance:25,retention:5,customerDays:30,supplierDays:45},{...a,name:"Scenario C",advance:10,customerDays:90,delay:30,costShock:8}];}
export function assess(c:Contract,t:Terms,companyOpening:number|null):Assessment{
 const missing:Label[]=[];
 const value=nonnegative(c.value)&&c.value!>0&&finite(t.priceShock)&&t.priceShock>=-100&&t.priceShock<=100?c.value!*(1+t.priceShock/100):null;
 const cost=c.costs.length>0&&c.costs.every(x=>nonnegative(x.amount))&&Number.isFinite(t.costShock)&&t.costShock>=-100&&t.costShock<=100?c.costs.reduce((a,x)=>a+x.amount!,0)*(1+t.costShock/100):null;
 const profit=value!==null&&cost!==null?value-cost:null;
 if(value===null)missing.push(["Contract value","Montant du contrat"]);
 if(cost===null)missing.push(["Complete estimated costs","Coûts estimés complets"]);
 const start=dateMs(c.start),end=dateMs(c.end),duration=(end-start)/DAY;
 const validDates=Number.isFinite(duration)&&duration>=0&&duration<=3650;
 if(!validDates)missing.push(["Valid start and end dates","Dates de début et fin valides"]);
 const shares=c.milestones.reduce((a,m)=>a+(m.share??0),0);
 const validTerms=[t.advance,t.retention].every(x=>nonnegative(x)&&x!<=100)&&t.advance!+t.retention!<=100&&integer(t.customerDays)&&integer(t.supplierDays)&&integer(c.release)&&integer(t.delay);
 if(!validTerms)missing.push(["Payment terms, advance and retention","Délais, avance et retenue"]);
 const validMilestones=c.milestones.length>0&&c.milestones.every(m=>integer(m.day)&&m.day!<=duration&&nonnegative(m.share)&&m.share!<=100)&&Math.abs(shares-100)<1e-6;
 if(!validMilestones)missing.push(["Milestones totaling 100% of the remaining value","Jalons totalisant 100 % du solde"]);
 if(!c.costs.every(x=>integer(x.day)&&x.day!<=duration))missing.push(["Dated cost schedule","Calendrier daté des coûts"]);
 const result:Assessment={value,cost,profit,margin:profit!==null&&value!>0?profit/value!*100:null,gap:null,lowest:null,companyLowest:null,breakEven:null,trough:null,events:[],missing,validSchedule:missing.length===0};
 if(!result.validSchedule)return result;
 const rows=new Map<number,{labels:string[];inflow:number;outflow:number}>();
 function event(day:number,label:string,inflow=0,outflow=0){const r=rows.get(day)??{labels:[],inflow:0,outflow:0};r.labels.push(label);r.inflow+=inflow;r.outflow+=outflow;rows.set(day,r);}
 event(0,"Start",value!*t.advance!/100);
 const remaining=value!*(1-(t.advance!+t.retention!)/100);
 c.milestones.forEach(m=>event(m.day!+t.customerDays!+t.delay,m.name||"Milestone",remaining*m.share!/100));
 event(duration+c.release!+t.delay,"Retention release",value!*t.retention!/100);
 c.costs.forEach(x=>event(x.day!+(x.payment==="supplier"?t.supplierDays!:0),x.name,0,x.amount!*(1+t.costShock/100)));
 let receipts=0,expenses=0,lowest=0,trough=c.start;
 const initial:Event={day:0,date:c.start,label:"Opening",inflow:0,outflow:0,net:0,receipts:0,expenses:0,cash:0,companyCash:companyOpening};
 const events:Event[]=[initial,...[...rows.entries()].sort(([a],[b])=>a-b).map(([day,row])=>{
  receipts+=row.inflow;expenses+=row.outflow;const cash=receipts-expenses,date=new Date(start+day*DAY).toISOString().slice(0,10);
  if(cash<lowest){lowest=cash;trough=date;}
  return {day,date,label:row.labels.join(" · "),inflow:row.inflow,outflow:row.outflow,net:row.inflow-row.outflow,receipts,expenses,cash,companyCash:companyOpening!==null?companyOpening+cash:null};
 })];
 result.events=events;result.lowest=lowest;result.gap=Math.max(0,-lowest);result.trough=trough;result.companyLowest=companyOpening!==null?companyOpening+lowest:null;
 // First event after the last negative balance; not economic/accounting break-even.
 if(events.some(e=>e.cash< -1e-8)){
  const lastNegative=events.reduce((a,e,i)=>e.cash< -1e-8?i:a,-1);
  result.breakEven=events[lastNegative+1]?.date??null;
 }else if(events.at(-1)!.cash>=-1e-8){result.breakEven=c.start;}
 return result;
}
export const baseline=sampleFinancials;
