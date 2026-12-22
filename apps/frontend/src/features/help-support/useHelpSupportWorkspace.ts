import {useState} from "react";
import type {Language} from "../dashboard/dashboardData";
import {guides,glossary,matches,validDraft} from "./helpSupportData";
export type View="overview"|"knowledge"|"article"|"search"|"glossary"|"contact"|"issue"|"tickets"|"detail";
export type Ticket={id:string;subject:string;description:string;kind:"contact"|"issue";created:string};
export function useHelpSupportWorkspace(language:Language){
 const t=(en:string,fr:string)=>language==="en"?en:fr;
 const [view,setView]=useState<View>("overview"),[query,setQuery]=useState(""),[category,setCategory]=useState("all"),[articleId,setArticleId]=useState("start"),[tickets,setTickets]=useState<Ticket[]>([]),[selected,setSelected]=useState<Ticket|null>(null);
 const [subject,setSubject]=useState(""),[description,setDescription]=useState(""),[review,setReview]=useState(false),[notice,setNotice]=useState("");
 const article=guides.find(g=>g.id===articleId)??guides[0];
 function navigate(v:View){setView(v);setNotice("");setReview(false);}
 function open(id:string){setArticleId(id);navigate("article");}
 function start(kind:"contact"|"issue"){setSubject("");setDescription("");navigate(kind);}
 function save(){if(!validDraft(subject,description)||!review||!(view==="contact"||view==="issue"))return;const item:Ticket={id:"DRAFT-"+(tickets.length+1),subject:subject.trim(),description:description.trim(),kind:view,created:new Date().toISOString()};setTickets(prev=>[item,...prev]);setSubject("");setDescription("");navigate("tickets");setNotice(t("Draft saved for this page session; not sent.","Brouillon enregistré pour cette session ; non envoyé."));}
 return {language,t,view,navigate,query,setQuery,category,setCategory,article,open,tickets,selected,openTicket:(item:Ticket)=>{setSelected(item);navigate("detail");},subject,setSubject,description,setDescription,review,setReview,notice,start,save,guideResults:guides.filter(g=>matches(query,[...g.title,...g.summary,...g.steps.flat()])),glossaryResults:glossary.filter(g=>matches(query,[...g.term,...g.definition]))};
}
export type HelpWorkspace=ReturnType<typeof useHelpSupportWorkspace>;
