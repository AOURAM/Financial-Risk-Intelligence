import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LayoutDashboard, Building2, FolderOpen, Activity, History, SlidersHorizontal, ClipboardCheck, FileText, ChevronDown, ChevronLeft, ChevronRight, User, Settings, CircleHelp } from "lucide-react";
import { diagnostics } from "../../features/dashboard/dashboardData";
import type { WorkspaceContext } from "../../features/dashboard/useDashboardWorkspace";
import { RadarLogo } from "./Brand";
import { contractViews, contractViewQuery, readContractView, type View } from "../../features/contract-risk/contractNavigation";

export default function Sidebar({ context }: { context: WorkspaceContext }) {
  const { diagnosticsOpen, isEmpty, isFull, isPartial, language, navigate, previewModule, section, setDiagnosticsOpen, setMobileMenu, t } = context;
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem("fri-sidebar-collapsed") === "true"; } catch { return false; }
  });
  const [searchParams] = useSearchParams();
  const currentContractView = readContractView(searchParams.get("contractView"));
  const [contractOpen, setContractOpen] = useState(section === "contract-risk");
  useEffect(() => {
    if (section === "contract-risk") setContractOpen(true);
  }, [section, currentContractView]);
  function navigateContract(view: View) {
    const params = section === "contract-risk" ? new URLSearchParams(searchParams) : new URLSearchParams();
    if (section !== "contract-risk") {
      if (isFull) params.set("preview", "full");
      else if (isPartial) params.set("preview", "partial");
    }
    const query = contractViewQuery(params, view).toString();
    navigate("/contract-risk" + (query ? "?" + query : ""));
    setMobileMenu(false);
  }
  function toggleContract() {
    if (collapsed && window.matchMedia("(min-width: 951px)").matches) {
      toggleSidebar();
      setContractOpen(true);
      if (section !== "contract-risk") navigateContract("list");
    } else if (section !== "contract-risk") {
      setContractOpen(true);
      navigateContract("list");
    } else setContractOpen(prev => !prev);
  }
  function toggleSidebar() {
    setCollapsed(prev => {
      const next = !prev;
      try { localStorage.setItem("fri-sidebar-collapsed", String(next)); } catch {}
      return next;
    });
  }
  const toggleLabel = collapsed ? t("Expand sidebar", "Développer le menu") : t("Collapse sidebar", "Réduire le menu");
  return (<aside className="db-sidebar" data-collapsed={collapsed}>
        <div className="db-brand-row">
        <Link to="/" className="db-brand" aria-label="Financial Risk Intelligence">
          <RadarLogo className="db-logo" />

          <div className="db-brand-text">
            <strong>FRI</strong>
            <span>Financial Risk Intelligence</span>
          </div>
        </Link>
          <button type="button" className="db-collapse-toggle" aria-label={toggleLabel}            title={toggleLabel} aria-expanded={!collapsed} onClick={toggleSidebar}>
            {collapsed ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}
          </button>
        </div>

        <nav className="db-navigation">
          <div className="db-nav-heading">
            {t("Workspace", "Espace de travail")}
          </div>

          <Link
            title={t("Overview", "Vue d'ensemble")} aria-label={t("Overview", "Vue d'ensemble")}
            to="/dashboard"
            aria-current={section === "overview" ? "page" : undefined} className={`db-nav-item ${
              section === "overview" ? "db-nav-active" : ""
            }`}
            onClick={() => setMobileMenu(false)}
          >
            <LayoutDashboard size={18} />
            <span className="db-nav-label">{t("Overview", "Vue d'ensemble")}</span>
          </Link>

          <Link
            title={t("Companies", "Entreprises")} aria-label={t("Companies", "Entreprises")}
            to="/companies"
            aria-current={section === "companies" ? "page" : undefined} className={`db-nav-item ${
              section === "companies" ? "db-nav-active" : ""
            }`}
            onClick={() => setMobileMenu(false)}
          >
            <Building2 size={18} />
            <span className="db-nav-label">{t("Companies", "Entreprises")}</span>
          </Link>

<Link
            title={t("Documents", "Documents")} aria-label={t("Documents", "Documents")}  to={isFull ? "/documents?preview=full" : "/documents"}
  aria-current={section === "documents" ? "page" : undefined} className={`db-nav-item ${
    section === "documents" ? "db-nav-active" : ""
  }`}
  onClick={() => setMobileMenu(false)}
>
  <FolderOpen size={18} />
  <span className="db-nav-label">Documents</span>
</Link>

          <div className="db-nav-heading">
            {t(
              "Financial intelligence",
              "Intelligence financière"
            )}
          </div>

          <button
            title={t("Diagnostics", "Diagnostics")} aria-label={t("Diagnostics", "Diagnostics")} className={`db-nav-item ${diagnostics.some(item => item.id === section) ? "db-nav-active" : ""}`}
            onClick={() =>
              (() => {
                if (collapsed && window.matchMedia("(min-width: 951px)").matches) {
                  toggleSidebar();
                  setDiagnosticsOpen(true);
                } else setDiagnosticsOpen(!diagnosticsOpen);
              })()
            }
            aria-expanded={diagnosticsOpen}
          >
            <Activity size={18} />
            <span className="db-nav-label">Diagnostics</span>

            <ChevronDown
              size={14}
              className={
                diagnosticsOpen ? "db-chevron-open" : ""
              }
            />
          </button>

{diagnosticsOpen && (
  <div className="db-subnavigation">

    {diagnostics.map(diagnostic => (
      <button
        key={diagnostic.id}
        aria-current={
          section === diagnostic.id
            ? "page"
            : undefined
        }
        onClick={() => {
          if (
            diagnostic.id === "financial-health" ||
            diagnostic.id === "credit-risk" ||
            diagnostic.id === "fraud-detection"||
            diagnostic.id === "cash-flow" ||
            diagnostic.id === "bankruptcy-risk"
          ) {
            const query = isFull
              ? "?preview=full"
              : isPartial
                ? "?preview=partial"
                : "";

            navigate(
              `/diagnostics/${diagnostic.id}${query}`
            );

            setMobileMenu(false);
            return;
          }

          previewModule(
            diagnostic.title[language]
          );
        }}
      >
        {diagnostic.title[language]}
      </button>
    ))}

  </div>
)}

          <Link
            title={t("Historical analysis", "Analyse historique")}
            aria-label={t("Historical analysis", "Analyse historique")}
            aria-current={section === "historical-analysis" ? "page" : undefined}
            className={`db-nav-item ${section === "historical-analysis" ? "db-nav-active" : ""}`}
            to={`/historical-analysis${isFull ? "?preview=full" : isPartial ? "?preview=partial" : ""}`}
            onClick={() => setMobileMenu(false)}
          >
            <History size={18} />
            <span className="db-nav-label">{t("Historical analysis", "Analyse historique")}</span>
          </Link>

          <Link
            title={t("Simulator", "Simulateur")} aria-label={t("Simulator", "Simulateur")}
            aria-current={section === "simulator" ? "page" : undefined}
            className={`db-nav-item ${section === "simulator" ? "db-nav-active" : ""}`}
            to={`/simulator${isFull ? "?preview=full" : isPartial ? "?preview=partial" : ""}`}
            onClick={() => setMobileMenu(false)}
          >
            <SlidersHorizontal size={18} />
            <span className="db-nav-label">{t("Simulator", "Simulateur")}</span>
          </Link>

          <button
            type="button"
            title={t("Contract Risk", "Risque contractuel")}
            aria-label={t("Contract Risk", "Risque contractuel")}
            aria-expanded={contractOpen}
            className={`db-nav-item ${section === "contract-risk" ? "db-nav-active" : ""}`}
            onClick={toggleContract}
          >
            <ClipboardCheck size={18} />
            <span className="db-nav-label">{t("Contract Risk", "Risque contractuel")}</span>
            <ChevronDown size={14} className={contractOpen ? "db-chevron-open" : ""}/>
          </button>
          {contractOpen && (
            <div className="db-subnavigation">
              <button type="button" aria-current={section==="contract-risk" && currentContractView==="list" ? "page" : undefined} onClick={()=>navigateContract("list")}>{t("Contracts overview", "Vue des contrats")}</button>
              {contractViews.map(([id,en,fr])=>(
                <button type="button" key={id} aria-current={section==="contract-risk" && currentContractView===id ? "page" : undefined} onClick={()=>navigateContract(id)}>{t(en,fr)}</button>
              ))}
            </div>
          )}


          <button
            title={t("Reports", "Rapports")} aria-label={t("Reports", "Rapports")}
            aria-current={section === "reports" ? "page" : undefined}
            className={`db-nav-item ${section === "reports" ? "db-nav-active" : ""}`}
            onClick={() => { navigate("/reports" + (isFull ? "?preview=full" : isPartial ? "?preview=partial" : "")); setMobileMenu(false); }}
          >
            <FileText size={18} />
            <span className="db-nav-label">{t("Reports", "Rapports")}</span>
          </button>
        </nav>

        <div className="db-sidebar-footer">
          <div className="db-sidebar-utilities">
            {[
              { icon: User, id: "profile", en: "Profile", fr: "Profil" },
              { icon: Settings, id: "settings", en: "Settings", fr: "Paramètres" },
              { icon: CircleHelp, id: "help-support", en: "Help & Support", fr: "Aide et assistance" },
            ].map(({ icon: Icon, id, en, fr }) => (
              <button key={en} type="button" className={`db-nav-item ${section === id ? "db-nav-active" : ""}`} aria-current={section === id ? "page" : undefined} title={t(en, fr)} aria-label={t(en, fr)} onClick={() => { navigate("/" + id + (isFull ? "?preview=full" : isPartial ? "?preview=partial" : "")); setMobileMenu(false); }}>
                <Icon size={18} /><span className="db-nav-label">{t(en, fr)}</span>
              </button>
            ))}
          </div>
          <div className="db-workspace-disclaimer">
          <strong>
            {isEmpty
              ? t("Your workspace", "Votre espace")
              : t("Demo workspace", "Espace de démonstration")}
          </strong>

          <p>
            {isEmpty
              ? t(
                  "Upload financial documents to begin.",
                  "Importez vos documents pour commencer."
                )
              : t(
                  "All figures shown here are fictional.",
                  "Toutes les données affichées sont fictives."
                )}
          </p>

          {!isEmpty && (
            <p>
              {t(
                "The sample score and mini charts are illustrative.",
                "Le score et les mini-graphiques sont illustratifs."
              )}
            </p>
          )}
          </div>
        </div>
      </aside>);
}
