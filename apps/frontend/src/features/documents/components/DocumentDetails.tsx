

import { FileText, X, Download } from "lucide-react";

import "../documents.css";
import type { WorkspaceContext } from "../useDocumentsWorkspace";
import { formatSize } from "../useDocumentsWorkspace";

export default function DocumentDetails({ context }: { context: WorkspaceContext }) {
  const { categoryLabel, demo, detail, fileUrl, setDetail, statusBadge, t } = context;
  return (<> {detail && (
        <div className="doc-overlay">
          <section
            className="doc-card doc-detail"
            role="dialog"
            aria-modal="true"
            aria-labelledby="doc-detail-title"
          >
            <div className="doc-section-heading">
              <div>
                <h2 id="doc-detail-title">
                  {t("Document details", "Détails du document")}
                </h2>
                <p>{detail.name}</p>
              </div>
              <button
                className="doc-link"
                aria-label={t("Close", "Fermer")}
                onClick={() => setDetail(null)}
              >
                <X size={22} />
              </button>
            </div>

            {statusBadge(detail.status)}

            <div className="doc-detail-grid">
              {[
                [t("Category", "Catégorie"), categoryLabel(detail.category)],
                [t("Reporting period", "Période"), detail.period],
                [t("Currency", "Devise"), detail.currency],
                [t("Framework", "Référentiel"), detail.framework],
                [t("Size", "Taille"), formatSize(detail.size)],
                [t("Date received", "Date de réception"), detail.date]
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            {fileUrl && /\.pdf$/i.test(detail.name) ? (
              <iframe
                className="doc-preview-frame"
                src={fileUrl}
                title={detail.name}
              />
            ) : (
              <div className="doc-extraction-empty">
                <FileText size={27} />
                <h3>{t("Source document review", "Consultation du document")}</h3>
                <p>
                  {demo
                    ? t("Fictional sample — no original file attached.", "Exemple fictif sans fichier original.")
                    : t("Automated financial extraction is not connected yet.", "L'extraction financière n'est pas encore connectée.")}
                </p>
              </div>
            )}

            <div className="doc-footer-actions">
              <button
                className="db-secondary-button"
                onClick={() => setDetail(null)}
              >
                {t("Close", "Fermer")}
              </button>

              {fileUrl && (
                <a
                  className="db-primary-button"
                  href={fileUrl}
                  download={detail.name}
                >
                  <Download size={16} />
                  {t("Download file", "Télécharger")}
                </a>
              )}
            </div>
          </section>
        </div>
      )} </>);
}
