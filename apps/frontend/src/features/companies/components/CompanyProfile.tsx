

import { Building2, ArrowLeft, ArrowUpRight, Pencil, Archive, ArchiveRestore, Upload, AlertCircle } from "lucide-react";

import "../companies.css";
import type { WorkspaceContext } from "../useCompanyWorkspace";
import { type ProfileTab } from "../useCompanyWorkspace";

export default function CompanyProfile({ context }: { context: WorkspaceContext }) {
  const { accountingPanel, activityPanel, archive, companyCurrency, companyStatus, countryName, diagnosticPanel, documentsPanel, industryName, infoPanel, openOverview, restore, screen, selected, setScreen, setTab, showPortfolio, t, tab, uploadDocuments } = context;
  return (<> {screen === "profile" && selected && (
        <>
          <button
            type="button"
            className="db-text-button co-back-button"
            onClick={showPortfolio}
          >
            <ArrowLeft size={17} />

            {t("Back to companies", "Retour aux entreprises")}
          </button>

          {selected.isDemo && (
            <div className="db-demo-banner">
              <AlertCircle size={17} />

              {t(
                "Fictional demonstration company.",
                "Entreprise fictive de démonstration."
              )}
            </div>
          )}

          <section className="db-card co-profile-header">
            <div className="co-profile-identity">
              <div className="co-profile-icon">
                <Building2 size={35} />
              </div>

              <div>
                <div className="co-profile-name">
                  <h1>{selected.legalName}</h1>
                  {companyStatus(selected)}
                </div>

                <p>
                  {countryName(selected.country)} ·{" "}
                  {industryName(selected)} ·{" "}
                  {companyCurrency(selected)}
                </p>
              </div>
            </div>

            <div className="co-profile-actions">
              {!selected.isDemo && selected.status === "active" && (
                <button
                  type="button"
                  className="db-secondary-button"
                  onClick={() => setScreen("edit")}
                >
                  <Pencil size={17} />
                  {t("Edit company", "Modifier")}
                </button>
              )}

              {selected.status === "active" && (
                <>
                  <button
                    type="button"
                    className="db-primary-button"
                    onClick={() => uploadDocuments(selected)}
                  >
                    <Upload size={17} />

                    {t("Upload documents", "Importer")}
                  </button>

                  <button
                    type="button"
                    className="db-secondary-button"
                    onClick={() => openOverview(selected)}
                  >
                    {t("Financial overview", "Vue financière")}

                    <ArrowUpRight size={17} />
                  </button>
                </>
              )}

              {!selected.isDemo && (
                <button
                  type="button"
                  className="db-secondary-button"
                  onClick={() =>
                    selected.status === "active"
                      ? archive(selected)
                      : restore(selected)
                  }
                >
                  {selected.status === "active"
                    ? <Archive size={17} />
                    : <ArchiveRestore size={17} />}

                  {selected.status === "active"
                    ? t("Archive", "Archiver")
                    : t("Restore", "Restaurer")}
                </button>
              )}
            </div>
          </section>

          <nav className="co-tabs" aria-label={t("Company sections", "Sections de l'entreprise")}>
            {([
              ["overview", t("Overview", "Vue d'ensemble")],
              ["information", t("Company information", "Informations")],
              ["accounting", t("Accounting configuration", "Comptabilité")],
              ["documents", t("Documents", "Documents")],
              ["diagnostics", t("Diagnostic history", "Historique des diagnostics")],
              ["activity", t("Activity", "Activité")],
            ] as Array<[ProfileTab, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={tab === id ? "co-tab-active" : ""}
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          {tab === "overview" && (
            <>
              <div className="co-profile-overview-grid">
                {documentsPanel(selected)}
                {diagnosticPanel(selected)}
              </div>

              {infoPanel(selected)}
              {accountingPanel(selected)}
            </>
          )}

          {tab === "information" && infoPanel(selected)}

          {tab === "accounting" && accountingPanel(selected)}

          {tab === "documents" && documentsPanel(selected)}

          {tab === "diagnostics" && diagnosticPanel(selected)}

          {tab === "activity" && activityPanel(selected)}
        </>
      )} </>);
}
