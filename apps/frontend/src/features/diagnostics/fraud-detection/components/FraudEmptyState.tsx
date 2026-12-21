import { Link } from "react-router-dom";
import { ShieldCheck, Upload } from "lucide-react";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudEmptyState({ workspace }: { workspace: FraudWorkspaceState }) {
  const { t, uploadPath } = workspace;

  return (
    <>
<section className="fh-card fh-empty-state">

          <div className="fh-empty-icon">
            <ShieldCheck size={34} />
          </div>

          <h2>
            {t(
              "No financial observations yet.",
              "Aucune observation financière pour le moment."
            )}
          </h2>

          <p>
            {t(
              "Upload financial statements, accounting journals and bank records to prepare an evidence-based anomaly review.",
              "Importez vos états financiers, journaux comptables et relevés bancaires pour préparer une analyse des anomalies."
            )}
          </p>

          <div className="fd-empty-actions">

            <Link
              to={uploadPath}
              className="db-primary-button"
            >
              <Upload size={17} />
              {t("Upload documents", "Importer des documents")}
            </Link>

            <a
              href="?preview=full&transactions=1"
              className="db-secondary-button"
            >
              {t("Explore fictional demonstration", "Explorer la démonstration")}
            </a>

          </div>

          <p className="fh-empty-note">
            {t(
              "Automatic extraction and investigation will be connected during backend development.",
              "L'extraction et l'analyse automatiques seront connectées lors du développement du backend."
            )}
          </p>

        </section>
    </>
  );
}
