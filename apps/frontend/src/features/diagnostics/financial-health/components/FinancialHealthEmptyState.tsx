import { Link } from "react-router-dom";
import { Activity, FileText, Upload } from "lucide-react";
import type { FinancialHealthWorkspaceState } from "../useFinancialHealthWorkspace";

export default function FinancialHealthEmptyState({ workspace }: { workspace: FinancialHealthWorkspaceState }) {
  const { company, t, uploadPath } = workspace;

  return (
    <>
<section className="fh-card fh-empty-state">
          <div className="fh-empty-icon">
            <Activity size={36} />
          </div>

          <h2>
            {t(
              "Your financial assessment starts here.",
              "Votre évaluation financière commence ici."
            )}
          </h2>

          <p>
            {t(
              "Add financial statements and complete document validation to make supported financial indicators available.",
              "Ajoutez vos états financiers et terminez leur validation pour obtenir les indicateurs disponibles."
            )}
          </p>

          <div className="fh-empty-requirements">
            {[
              [
                t("Balance sheet", "Bilan"),
                t("Liquidity and capital structure", "Liquidité et structure financière"),
              ],
              [
                t("Income statement", "Compte de résultat"),
                t("Profitability and revenue", "Rentabilité et revenus"),
              ],
              [
                t("Cash flow statement", "Tableau des flux"),
                t("Cash generation and cash flow quality", "Génération de trésorerie"),
              ],
            ].map(([title, description]) => (
              <div className="fh-requirement" key={title}>
                <FileText size={22} />

                <div>
                  <strong>{title}</strong>
                  <small>{description}</small>
                </div>

                <span className="fh-status">
                  {t("Awaiting verified data", "Données vérifiées attendues")}
                </span>
              </div>
            ))}
          </div>

          <Link
            to={company ? uploadPath : "/companies"}
            className="db-primary-button"
          >
            <Upload size={17} />
            {company
              ? t("Upload financial documents", "Importer les documents")
              : t("Add a company", "Ajouter une entreprise")}
          </Link>

          <small className="fh-empty-note">
            {t(
              "No real financial calculations are connected in this frontend preview.",
              "Les calculs financiers réels ne sont pas encore connectés."
            )}
          </small>
        <Link className="fh-link dr-demo-link" to="?preview=full">
            {t("Explore fictional demonstration", "Explorer la démonstration fictive")}
          </Link>
        </section>
    </>
  );
}
