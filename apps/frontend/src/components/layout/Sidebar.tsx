import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LayoutDashboard, Building2, FolderOpen, Activity, Landmark, ShieldAlert, Wallet, TrendingDown, History, SlidersHorizontal, ClipboardCheck, FileText, ChevronDown, PanelLeftClose, PanelLeftOpen, User, Settings, CircleHelp } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { diagnostics } from "../../features/dashboard/dashboardData";
import type { WorkspaceContext } from "../../features/dashboard/useDashboardWorkspace";
import { RadarLogo } from "./Brand";
import { contractViews, contractViewQuery, readContractView, type View } from "../../features/contract-risk/contractNavigation";

const diagnosticIcons: Record<string, LucideIcon> = {
  "financial-health": Activity, "credit-risk": Landmark, "fraud-detection": ShieldAlert,
  "cash-flow": Wallet, "bankruptcy-risk": TrendingDown,
};

export default function Sidebar({ context }: { context: WorkspaceContext }) {
  const { isEmpty, isFull, isPartial, language, navigate, section, setMobileMenu, t } = context;
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem("fri-sidebar-collapsed") === "true"; } catch { return false; }
  });
  const [searchParams] = useSearchParams();
  const currentContractView = readContractView(searchParams.get("contractView"));
  const [contractOpen, setContractOpen] = useState(section === "contract-risk");
  useEffect(() => { setContractOpen(section === "contract-risk"); }, [section, currentContractView]);
  const preview = isFull ? "?preview=full" : isPartial ? "?preview=partial" : "";
  function navigateContract(view: View) {
    const params = section === "contract-risk" ? new URLSearchParams(searchParams) : new URLSearchParams(preview);
    const query = contractViewQuery(params, view).toString();
    navigate("/contract-risk" + (query ? "?" + query : ""));
    setMobileMenu(false);
  }
  function toggleSidebar() {
    setCollapsed(prev => {
      const next = !prev;
      try { localStorage.setItem("fri-sidebar-collapsed", String(next)); } catch {}
      return next;
    });
  }
  function toggleContract() {
    if (collapsed && window.matchMedia("(min-width: 951px)").matches) {
      toggleSidebar(); setContractOpen(true);
      if (section !== "contract-risk") navigateContract("list");
    } else if (section !== "contract-risk") {
      setContractOpen(true); navigateContract("list");
    } else setContractOpen(prev => !prev);
  }
  function navItem(id: string, path: string, label: string, Icon: LucideIcon) {
    const active = section === id;
    return <Link key={id} to={path + preview} title={label} aria-label={label}
      aria-current={active ? "page" : undefined} className={`db-nav-item ${active ? "db-nav-active" : ""}`}
      onClick={() => setMobileMenu(false)}><Icon size={17} strokeWidth={1.8} aria-hidden="true"/><span className="db-nav-label">{label}</span></Link>;
  }
  const toggleLabel = collapsed ? t("Expand sidebar", "Développer le menu") : t("Collapse sidebar", "Réduire le menu");
  const accountLabel = isEmpty ? t("Your workspace","Votre espace") : t("Demo workspace","Espace de démonstration");
  const accountDescription = isEmpty ? t("Account preview","Aperçu du compte") : t("Fictional data only","Données fictives uniquement");
  return <aside className="db-sidebar" data-collapsed={collapsed}>
    <div className="db-brand-row">
      <Link to="/" className="db-brand" aria-label="Financial Risk Intelligence">
        <RadarLogo className="db-logo"/>
        <div className="db-brand-text"><strong>FRI</strong><span>Financial Risk Intelligence</span></div>
      </Link>
      <button type="button" className="db-collapse-toggle" aria-label={toggleLabel} title={toggleLabel} aria-expanded={!collapsed} onClick={toggleSidebar}>
        {collapsed ? <PanelLeftOpen size={17}/> : <PanelLeftClose size={17}/>}
      </button>
    </div>
    <nav className="db-navigation" aria-label={t("Main navigation","Navigation principale")}>
      <div className="db-nav-group">
        <div className="db-nav-heading">{t("Workspace","Espace de travail")}</div>
        {navItem("overview","/dashboard",t("Overview","Vue d’ensemble"),LayoutDashboard)}
        {navItem("companies","/companies",t("Companies","Entreprises"),Building2)}
        {navItem("documents","/documents","Documents",FolderOpen)}
      </div>
      <div className="db-nav-group">
        <div className="db-nav-heading">{t("Diagnostics","Diagnostics")}</div>
        {diagnostics.map(d=>navItem(d.id,"/diagnostics/"+d.id,d.title[language],diagnosticIcons[d.id]??Activity))}
      </div>
      <div className="db-nav-group">
        <div className="db-nav-heading">{t("Analysis","Analyse")}</div>
        {navItem("historical-analysis","/historical-analysis",t("Historical analysis","Analyse historique"),History)}
        {navItem("simulator","/simulator",t("Simulator","Simulateur"),SlidersHorizontal)}
        <button type="button" title={t("Contract Risk","Risque contractuel")} aria-label={t("Contract Risk","Risque contractuel")}
          aria-expanded={contractOpen} aria-controls="db-contract-navigation" className={`db-nav-item ${section==="contract-risk"?"db-nav-active":""}`} onClick={toggleContract}>
          <ClipboardCheck size={17} strokeWidth={1.8}/><span className="db-nav-label">{t("Contract Risk","Risque contractuel")}</span><ChevronDown size={13} className={contractOpen?"db-chevron-open":""}/>
        </button>
        <div id="db-contract-navigation" className="db-subnavigation db-contract-subnav" hidden={!contractOpen}>
          <button type="button" aria-current={section==="contract-risk"&&currentContractView==="list"?"page":undefined} onClick={()=>navigateContract("list")}>{t("Contracts overview","Vue des contrats")}</button>
          {contractViews.map(([id,en,fr])=><button type="button" key={id} aria-current={section==="contract-risk"&&currentContractView===id?"page":undefined} onClick={()=>navigateContract(id)}>{t(en,fr)}</button>)}
        </div>
        {navItem("reports","/reports",t("Reports","Rapports"),FileText)}
      </div>
    </nav>
    <div className="db-sidebar-footer">
      <nav className="db-sidebar-utilities" aria-label={t("Account and support","Compte et assistance")}>
        {navItem("profile","/profile",t("Profile","Profil"),User)}
        {navItem("settings","/settings",t("Settings","Paramètres"),Settings)}
        {navItem("help-support","/help-support",t("Help & Support","Aide et assistance"),CircleHelp)}
      </nav>
      <Link to={"/profile"+preview} onClick={()=>setMobileMenu(false)} className="db-account-card" title={accountLabel+" · "+accountDescription} aria-label={t("Open profile","Ouvrir le profil")+" — "+accountLabel}>
        <span className="db-account-avatar"><User size={17} strokeWidth={1.8}/></span>
        <span className="db-account-copy"><strong>{accountLabel}</strong><span>{accountDescription}</span></span>
      </Link>
    </div>
  </aside>;
}
