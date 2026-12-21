
import { Link } from "react-router-dom";
import { Upload, FileText, FolderOpen, CircleCheck, ArrowRight, ArrowLeft, ShieldCheck, X } from "lucide-react";

import "../documents.css";
import type { WorkspaceContext } from "../useDocumentsWorkspace";
import { type Category, categories, formatSize } from "../useDocumentsWorkspace";

export default function DocumentUpload({ context }: { context: WorkspaceContext }) {
  const { addFiles, categoryLabel, company, completeMetadata, confirmed, demo, drafts, nextStep, setConfirmed, setDrafts, setStep, setView, statusBadge, step, submitDocuments, t, updateDraft, view } = context;
  return (<> {view === "upload" && (
        <section className="doc-card doc-upload">
          <h2>
            {t("Upload & intake workflow", "Importation des documents")}
          </h2>

          {demo || !company ? (
            <div className="doc-empty">
              <FolderOpen size={32} />
              <h2>
                {demo
                  ? t("Read-only demonstration", "Démonstration en lecture seule")
                  : t("Select a company first", "Sélectionnez une entreprise")}
              </h2>
              <Link
                className="db-primary-button"
                to={demo ? "/documents" : "/companies"}
              >
                {demo
                  ? t("My workspace", "Mon espace")
                  : t("Manage companies", "Gérer les entreprises")}
              </Link>
            </div>
          ) : (
            <>
              <div className="doc-stepper">
                {[
                  t("File selection", "Sélection"),
                  t("Classification", "Classification"),
                  t("Review & submit", "Vérification et envoi")
                ].map((label, index) => (
                  <div
                    key={label}
                    className={`doc-step ${step >= index + 1 ? "doc-step-active" : ""}`}
                  >
                    <span>
                      {step > index + 1
                        ? <CircleCheck size={17} />
                        : index + 1}
                    </span>
                    {label}
                  </div>
                ))}
              </div>

              {step === 1 && (
                <>
                  <h3>
                    {t("Select financial documents", "Sélectionnez les documents")}
                  </h3>

                  <div
                    className="doc-dropzone"
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => {
                      e.preventDefault();
                      addFiles(Array.from(e.dataTransfer.files));
                    }}
                  >
                    <Upload size={32} />
                    <strong>
                      {t("Drag and drop your files here", "Glissez vos fichiers ici")}
                    </strong>
                    <p>PDF, XLSX, CSV</p>

                    <label className="db-secondary-button doc-file-picker">
                      {t("Browse files", "Parcourir les fichiers")}
                      <input
                        type="file"
                        multiple
                        accept=".pdf,.xlsx,.csv"
                        onChange={e => {
                          addFiles(Array.from(e.target.files || []));
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  <div className="doc-file-list">
                    {drafts.map(document => (
                      <div className="doc-queued-file" key={document.id}>
                        <FileText size={21} />
                        <div>
                          <strong>{document.name}</strong>
                          <small>{formatSize(document.size)}</small>
                        </div>
                        <button
                          className="doc-link"
                          aria-label={t("Remove file", "Retirer le fichier")}
                          onClick={() => setDrafts(
                            previous => previous.filter(d => d.id !== document.id)
                          )}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="doc-info">
                    <ShieldCheck size={19} />
                    {t(
                      "Document categories are suggested from filenames. Company settings come from onboarding and must be confirmed.",
                      "Les catégories sont suggérées à partir des noms de fichiers. Les paramètres de l'entreprise doivent être confirmés."
                    )}
                  </div>

                  {drafts.map(document => (
                    <div className="doc-classification" key={document.id}>
                      <div className="doc-file">
                        <FileText size={23} />
                        <strong>{document.name}</strong>
                      </div>

                      <div className="doc-form-grid">
                        <label>
                          {t("Document category", "Catégorie")}
                          <select
                            value={document.category}
                            onChange={e => updateDraft(document.id, {
                              category: e.target.value as Category
                            })}
                          >
                            {(Object.keys(categories) as Category[]).map(key => (
                              <option value={key} key={key}>
                                {categoryLabel(key)}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label>
                          {t("Reporting period", "Période comptable")} *
                          <input
                            placeholder="FY 2025"
                            value={document.period}
                            onChange={e => updateDraft(document.id, {
                              period: e.target.value
                            })}
                          />
                        </label>

                        <label>
                          {t("Currency", "Devise")} *
                          <input
                            placeholder="MAD, EUR, USD..."
                            value={document.currency}
                            onChange={e => updateDraft(document.id, {
                              currency: e.target.value.toUpperCase()
                            })}
                          />
                        </label>

                        <label>
                          {t("Accounting framework", "Référentiel comptable")} *
                          <input
                            placeholder="CGNC, IFRS..."
                            value={document.framework}
                            onChange={e => updateDraft(document.id, {
                              framework: e.target.value
                            })}
                          />
                        </label>

                        <label>
                          {t("Reporting units", "Unités")} *
                          <select
                            value={document.units}
                            onChange={e => updateDraft(document.id, {
                              units: e.target.value
                            })}
                          >
                            <option value="">{t("Select", "Sélectionner")}</option>
                            <option value="units">{t("Units", "Unités")}</option>
                            <option value="thousands">{t("Thousands", "Milliers")}</option>
                            <option value="millions">Millions</option>
                            <option value="unknown">{t("Unknown", "Inconnu")}</option>
                          </select>
                        </label>

                        <label>
                          {t("Reporting scope", "Périmètre comptable")} *
                          <select
                            value={document.scope}
                            onChange={e => updateDraft(document.id, {
                              scope: e.target.value
                            })}
                          >
                            <option value="">{t("Select", "Sélectionner")}</option>
                            <option value="individual">{t("Individual", "Individuel")}</option>
                            <option value="consolidated">{t("Consolidated", "Consolidé")}</option>
                            <option value="unknown">{t("Unknown", "Inconnu")}</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {step === 3 && (
                <div className="doc-review">
                  <h3>
                    {t("Review document information", "Vérifiez les informations")}
                  </h3>

                  <div className="doc-info">
                    <CircleCheck size={20} />
                    {t(
                      "File format and required metadata checks completed. Financial verification has not been performed.",
                      "Le format et les métadonnées ont été contrôlés. La vérification financière reste à effectuer."
                    )}
                  </div>

                  {drafts.map(document => (
                    <div className="doc-queued-file" key={document.id}>
                      <FileText size={22} />
                      <div>
                        <strong>{document.name}</strong>
                        <small>
                          {categoryLabel(document.category)} ·{" "}
                          {document.period} · {document.currency} ·{" "}
                          {document.framework}
                        </small>
                      </div>
                      {statusBadge("pending")}
                    </div>
                  ))}

                  <label className="doc-confirm">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={e => setConfirmed(e.target.checked)}
                    />
                    {t(
                      "I confirm the declared document information.",
                      "Je confirme les informations déclarées."
                    )}
                  </label>

                  <p className="doc-muted">
                    {t(
                      "This frontend preview retains files only for the current session.",
                      "Cet aperçu conserve les fichiers uniquement pour la session actuelle."
                    )}
                  </p>
                </div>
              )}

              <div className="doc-footer-actions">
                <button
                  className="db-secondary-button"
                  onClick={() => {
                    if (step === 1) setView("library");
                    else setStep(previous => previous - 1);
                  }}
                >
                  <ArrowLeft size={16} />
                  {t("Back", "Retour")}
                </button>

                {step < 3 ? (
                  <button
                    className="db-primary-button"
                    disabled={step === 1 ? !drafts.length : !completeMetadata}
                    onClick={nextStep}
                  >
                    {t("Continue", "Continuer")}
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    className="db-primary-button"
                    disabled={!confirmed || !completeMetadata}
                    onClick={submitDocuments}
                  >
                    {t("Add documents", "Ajouter les documents")}
                    <CircleCheck size={17} />
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      )} </>);
}
