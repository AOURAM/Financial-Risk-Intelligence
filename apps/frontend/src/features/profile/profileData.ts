import type {Capability,Label,Membership,Personal,Profile,Professional,Role,Mode} from "./profile.types";
export const roleLabels:Record<Role,Label>={owner:["Organization Owner","Propriétaire"],admin:["Administrator","Administrateur"],analyst:["Financial Analyst","Analyste financier"],viewer:["Viewer","Lecteur"]};
export const capabilities:[Capability,Label][]=[
 ["view",["View company information","Consulter les données des sociétés"]],["upload",["Upload financial documents","Importer des documents financiers"]],["diagnostics",["Run diagnostics","Lancer les diagnostics"]],["simulate",["Create simulations","Créer des simulations"]],["reports",["Generate reports","Générer des rapports"]],["manage",["Manage company records","Gérer les fiches sociétés"]]];
const allowed:Record<Role,Capability[]>={owner:capabilities.map(c=>c[0]),admin:capabilities.map(c=>c[0]),analyst:["view","upload","diagnostics","simulate","reports"],viewer:["view"]};
export function canPreview(m:Membership|undefined,c:Capability){return !!m&&m.status==="active"&&allowed[m.role].includes(c);}
export function selectMembership(members:Membership[],id:string){return members.find(m=>m.id===id&&m.status==="active");}
export const memberships:Membership[]=[
 {id:"org-demo-atlas",organization:"Atlas Precision Industries SARL",role:"analyst",joined:"2024-01-14",status:"active"},
 {id:"org-demo-maghreb",organization:"Maghreb Cold Chain Logistics SA",role:"admin",joined:"2024-06-03",status:"active"},
 {id:"org-demo-advisory",organization:"Benali Advisory & Analytics SARL",role:"owner",joined:"2024-02-02",status:"active"},
 {id:"org-demo-solar",organization:"Casablanca Solar Components SARL",role:"viewer",joined:"2025-11-11",status:"active"}];
export const countries:[string,Label][]=[["MA",["Morocco","Maroc"]],["FR",["France","France"]],["GB",["United Kingdom","Royaume-Uni"]],["AE",["United Arab Emirates","Émirats arabes unis"]],["OTHER",["Other","Autre"]]];
export const timezones=["Africa/Casablanca","Europe/Paris","Europe/London","Asia/Dubai","UTC"];
export function makeProfile(mode:Mode):Profile{
 return mode==="demo"?{personal:{firstName:"Karim",lastName:"Benali",email:"karim.benali@example.com",phone:"",country:"MA",timezone:"Africa/Casablanca"},professional:{title:"Lead Financial Analyst",department:"Corporate Risk & Treasury",specialization:"CGNC & IFRS credit risk, working capital and contract cash-flow modeling",bio:"Supports financial decision-making through multi-period diagnostics, scenario analysis and pre-signature contract reviews."},created:"2024-01-14",emailStatus:"not-connected"}:{personal:{firstName:"Salma",lastName:"El Amrani",email:"salma.elamrani@example.com",phone:"",country:"MA",timezone:"Africa/Casablanca"},professional:{title:"",department:"",specialization:"",bio:""},created:"2026-12-22",emailStatus:"not-connected"};
}
export function cleanPersonal(p:Personal):Personal{return {firstName:p.firstName.trim(),lastName:p.lastName.trim(),email:p.email.trim(),phone:p.phone.trim(),country:p.country,timezone:p.timezone};}
export function validatePersonal(p:Personal):Partial<Record<keyof Personal,Label>>{
 const v=cleanPersonal(p),errors:Partial<Record<keyof Personal,Label>>={};
 if(!v.firstName||v.firstName.length>80)errors.firstName=["Enter a first name (1–80 characters).","Saisissez un prénom (1–80 caractères)."];
 if(!v.lastName||v.lastName.length>80)errors.lastName=["Enter a last name (1–80 characters).","Saisissez un nom (1–80 caractères)."];
 if(v.email.length>254||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).test(v.email))errors.email=["Enter a valid email format.","Saisissez une adresse e-mail valide."];
 if(v.phone&&!/^\+[1-9]\d{6,14}$/.test(v.phone.replace(/[ .()-]/g,"")))errors.phone=["Use an international number beginning with +, or leave blank.","Utilisez un numéro international commençant par +, ou laissez vide."];
 if(!countries.some(c=>c[0]===v.country))errors.country=["Select a country.","Sélectionnez un pays."];
 if(!timezones.includes(v.timezone))errors.timezone=["Select a time zone.","Sélectionnez un fuseau horaire."];
 return errors;
}
export function cleanProfessional(p:Professional):Professional{return {title:p.title.trim(),department:p.department.trim(),specialization:p.specialization.trim(),bio:p.bio.trim()};}
export const professionalLimits:Record<keyof Professional,number>={title:100,department:100,specialization:240,bio:600};
export function validateProfessional(p:Professional){return (Object.keys(professionalLimits) as (keyof Professional)[]).filter(k=>p[k].trim().length>professionalLimits[k]);}
