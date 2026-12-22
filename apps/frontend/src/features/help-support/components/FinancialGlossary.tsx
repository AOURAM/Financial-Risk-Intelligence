import {useState} from "react";
import {glossary,matches} from "../helpSupportData";
import type {HelpWorkspace} from "../useHelpSupportWorkspace";
export default function FinancialGlossary({w}:{w:HelpWorkspace}){const [q,setQ]=useState(""),{t}=w;const terms=glossary.filter(g=>matches(q,[...g.term,...g.definition]));return <section className="sh-card sh-article"><h2>{t("Financial glossary","Glossaire financier")}</h2><label className="sh-field">{t("Find a term","Rechercher un terme")}<input value={q} onChange={e=>setQ(e.target.value)}/></label>{terms.map(g=><section key={g.term[0]}><h3>{t(...g.term)}</h3><p>{t(...g.definition)}</p></section>)}{!terms.length&&<p>{t("No matching terms.","Aucun terme correspondant.")}</p>}</section>;}
