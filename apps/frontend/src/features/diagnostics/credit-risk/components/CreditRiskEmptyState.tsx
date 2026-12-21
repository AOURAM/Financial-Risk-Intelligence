import { Link } from "react-router-dom";
import { FileText, ShieldCheck, Upload } from "lucide-react";
import type { CreditRiskWorkspaceState } from "../useCreditRiskWorkspace";

export default function CreditRiskEmptyState({ workspace }: { workspace: CreditRiskWorkspaceState }) {
  const { t, uploadPath } = workspace;

  return (
    <>
<section className="fh-card cr-empty">

          <div className="cr-empty-icon">
            <ShieldCheck size={34} />
          </div>

          <h2>
            {t(
              "Build your first credit assessment.",
              "Préparez votre première analyse de crédit."
            )}
          </h2>

          <p>
            {t(
              "Add financial statements and supporting debt records. Indicators will become available when the required inputs are verified.",
              "Ajoutez les états financiers et les justificatifs de dette. Les indicateurs seront disponibles après vérification des données nécessaires."
            )}
          </p>

          <div className="cr-empty-documents">

            {[
              t("Balance sheet", "Bilan"),
              t("Income statement", "Compte de résultat"),
              t("Cash flow statement", "Tableau des flux"),
              t("Debt repayment schedules", "Échéanciers de dette"),
            ].map(item => (
              <div key={item}>
                <FileText size={18} />
                {item}
              </div>
            ))}

          </div>

          <Link
            to={uploadPath}
            className="db-primary-button"
          >
            <Upload size={16} />
            {t("Upload documents", "Importer des documents")}
          </Link>

          <small>
            {t(
              "Automatic extraction and verification will be connected during backend implementation.",
              "L'extraction et la vérification automatiques seront connectées lors du développement du backend."
            )}
          </small>

        <Link className="fh-link dr-demo-link" to="?preview=full&contractual=1">
            {t("Explore fictional demonstration", "Explorer la démonstration fictive")}
          </Link>
        </section>
    </>
  );
}
