import type {Label,Preferences} from "./settings.types";
export const notificationEvents:[string,Label,Label][]=[
 ["risk",["Financial risk alerts","Alertes de risque financier"],["Potential threshold breaches","Dépassements potentiels de seuils"]],
 ["missing",["Missing financial documents","Documents financiers manquants"],["Required evidence not available","Justificatifs nécessaires indisponibles"]],
 ["processing",["Document processing status","Statut du traitement des documents"],["Validation and extraction updates","Mises à jour de validation et extraction"]],
 ["diagnostics",["Diagnostic completion","Fin des diagnostics"],["Completion notices","Avis de fin"]],
 ["history",["Historical performance changes","Variations des performances historiques"],["Period-over-period changes","Variations entre périodes"]],
 ["contract",["Contract risk warnings","Alertes de risque contractuel"],["Hypothetical margin or cash pressure","Pressions hypothétiques de marge ou de trésorerie"]],
 ["reports",["Report generation","Génération de rapports"],["Report availability","Disponibilité des rapports"]],
 ["security",["Account security notices","Avis de sécurité du compte"],["Security-related notices","Avis relatifs à la sécurité"]]
];
export const PREF_KEY="fri-personal-preferences-v1";
export function defaults():Preferences{return {date:"dmy",number:"fr",reportLanguage:"interface",reportFormat:"pdf",notifications:Object.fromEntries(notificationEvents.map(([id])=>[id,{inApp:true,email:false}]))};}
export function normalizePreferences(value:unknown):Preferences{
 const d=defaults();if(!value||typeof value!=="object")return d;const x=value as Partial<Preferences>;
 if(x.date==="dmy"||x.date==="iso"||x.date==="mdy")d.date=x.date;
 if(x.number==="en"||x.number==="fr")d.number=x.number;
 if(x.reportLanguage==="interface"||x.reportLanguage==="en"||x.reportLanguage==="fr")d.reportLanguage=x.reportLanguage;
 if(x.reportFormat==="pdf"||x.reportFormat==="csv"||x.reportFormat==="xlsx")d.reportFormat=x.reportFormat;
 for(const key of Object.keys(d.notifications)){const n=x.notifications?.[key];if(n&&typeof n.inApp==="boolean"&&typeof n.email==="boolean")d.notifications[key]={inApp:n.inApp,email:n.email};}
 return d;
}
export function readPreferences():Preferences{try{return normalizePreferences(JSON.parse(localStorage.getItem(PREF_KEY)||"null"));}catch{return defaults();}}
export function writePreferences(p:Preferences){try{localStorage.setItem(PREF_KEY,JSON.stringify(normalizePreferences(p)));return true;}catch{return false;}}
export function exampleDate(p:Preferences){return p.date==="iso"?"2026-12-22":p.date==="mdy"?"12/22/2026":"22/12/2026";}
export function exampleNumber(p:Preferences){return new Intl.NumberFormat(p.number==="fr"?"fr-FR":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2}).format(1234567.89);}
