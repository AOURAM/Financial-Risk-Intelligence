import { Link } from "react-router-dom";
import { ArrowRight, FileText, Info } from "lucide-react";
import { evidenceCategories } from "../fraudDetectionData";
import type { FraudWorkspaceState } from "../useFraudWorkspace";

export default function FraudEvidence({ workspace }: { workspace: FraudWorkspaceState }) {
  const { documentsPath, evidence, evidenceCount, language, t } = workspace;

  return (
    <>
<section
        className="fh-card"
        id="fd-evidence"
      >

        <div className="fh-card-heading fd-heading-row">

          <div>
            <h2>
              {t(
                "Supporting evidence checklist",
                "Liste des pièces justificatives"
              )}
            </h2>

            <p>
              {evidenceCount} / {evidenceCategories.length}{" "}
              {t("Evidence categories available", "Catégories disponibles")}
            </p>
          </div>

          <Link
            to={documentsPath}
            className="db-secondary-button"
          >
            {t("Manage documents", "Gérer les documents")}
            <ArrowRight size={15} />
          </Link>

        </div>

        <div className="fd-evidence-grid">

          {evidenceCategories.map((category, index) => (

            <div className="fd-evidence-item" key={category.en}>

              <FileText size={19} />

              <div>
                <strong>{category[language]}</strong>

                <span className={`fd-evidence-status fd-evidence-${evidence[index]}`}>

                  {evidence[index] === "available"
                    ? t("Available", "Disponible")
                    : evidence[index] === "pending"
                      ? t("Pending verification", "En attente")
                      : t("Missing", "Manquant")}

                </span>

              </div>

            </div>

          ))}

        </div>

        <div className="fh-coverage-note">

          <Info size={17} />

          <p>
            {t(
              "Anomaly screening requires qualified records and human review. Missing evidence cannot establish the absence of irregular activity.",
              "La détection des anomalies nécessite des données qualifiées et un examen humain. L'absence de données ne prouve pas l'absence d'irrégularités."
            )}
          </p>

        </div>

      </section>
    </>
  );
}
