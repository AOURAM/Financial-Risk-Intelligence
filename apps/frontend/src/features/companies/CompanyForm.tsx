
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Check,
  ShieldCheck,
} from "lucide-react";

import {
  getCountries,
  getCurrencies,
  getFiscalMonths,
  industries,
  subsectors,
  legalStructures,
  companySizes,
  listingStatuses,
  identifierTypes,
  frameworks,
  frequencies,
  reportingUnits,
  reportingScopes,
  UNKNOWN,
  option,
} from "../onboarding/onboardingData";

import type {
  Language,
  Option,
} from "../onboarding/onboardingData";

import {
  emptyCompany,
} from "./companyStore";

import type {
  CompanyDraft,
  CompanyIdentifier,
} from "./companyStore";

type Props = {
  language: Language;
  initial?: CompanyDraft;
  onSave: (draft: CompanyDraft) => void;
  onCancel: () => void;
};

export default function CompanyForm({
  language,
  initial,
  onSave,
  onCancel,
}: Props) {
  const [step, setStep] = useState(1);

  const [draft, setDraft] = useState<CompanyDraft>(
    initial
      ? {
          ...initial,
          identifiers: initial.identifiers.map((item) => ({
            ...item,
          })),
        }
      : { ...emptyCompany, identifiers: [] }
  );

  const [error, setError] = useState("");

  const t = (en: string, fr: string) =>
    language === "en" ? en : fr;

  type TextKey = Exclude<keyof CompanyDraft, "identifiers">;

  const update = (key: TextKey, value: string) => {
    setDraft((old) => ({
      ...old,
      [key]: value,
      ...(key === "industry"
        ? { subsector: "", industryOther: "" }
        : {}),
      ...(key === "framework" ? { frameworkOther: "" } : {}),
      ...(key === "currency" ? { currencyOther: "" } : {}),
      ...(key === "legalStructure"
        ? { legalStructureOther: "" }
        : {}),
    }));

    setError("");
  };

  const input = (
    key: TextKey,
    label: string,
    placeholder = "",
    required = false
  ) => (
    <label className="co-field">
      <span>
        {label}
        {required && <b className="co-required"> *</b>}
      </span>

      <input
        value={draft[key]}
        placeholder={placeholder}
        required={required}
        maxLength={200}
        onChange={(e) => update(key, e.target.value)}
      />
    </label>
  );

  const select = (
    key: TextKey,
    label: string,
    options: Option[],
    required = false,
    disabled = false
  ) => (
    <label className="co-field">
      <span>
        {label}
        {required && <b className="co-required"> *</b>}
      </span>

      <select
        value={draft[key]}
        required={required}
        disabled={disabled}
        onChange={(e) => update(key, e.target.value)}
      >
        <option value="">
          {t("Select an option", "Sélectionner")}
        </option>

        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item[language]}
          </option>
        ))}
      </select>
    </label>
  );

  const changeIdentifier = (
    index: number,
    key: keyof CompanyIdentifier,
    value: string
  ) => {
    setDraft((old) => ({
      ...old,
      identifiers: old.identifiers.map((item, position) =>
        position === index
          ? { ...item, [key]: value }
          : item
      ),
    }));

    setError("");
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (step === 1) {
      if (
        !draft.legalName.trim() ||
        !draft.country ||
        !draft.industry
      ) {
        setError(
          t(
            "Complete the legal name, country and industry.",
            "Complétez le nom, le pays et le secteur."
          )
        );
        return;
      }

      if (
        draft.identifiers.some(
          (item) => !item.type || !item.value.trim()
        )
      ) {
        setError(
          t(
            "Complete or remove every registration identifier.",
            "Complétez ou supprimez chaque identifiant."
          )
        );
        return;
      }

      const identifiers = draft.identifiers.map(
        (item) =>
          `${item.type}:${item.value.trim().toUpperCase()}`
      );

      if (new Set(identifiers).size !== identifiers.length) {
        setError(
          t(
            "Duplicate registration identifiers are not allowed.",
            "Les identifiants en double ne sont pas autorisés."
          )
        );
        return;
      }

      setStep(2);
      setError("");
      return;
    }

    if (
      draft.currency === "other" &&
      !/^[A-Za-z]{3}$/.test(draft.currencyOther.trim())
    ) {
      setError(
        t(
          "Enter a three-letter currency code.",
          "Saisissez un code de devise à trois lettres."
        )
      );
      return;
    }

    onSave({
      ...draft,
      legalName: draft.legalName.trim(),
      currencyOther: draft.currencyOther.trim().toUpperCase(),
      identifiers: draft.identifiers.map((item) => ({
        ...item,
        value: item.value.trim(),
      })),
    });
  };

  return (
    <div className="co-form-page">
      <div className="co-page-heading">
        <div>
          <p className="db-eyebrow">
            {t(`Step ${step} of 2`, `Étape ${step} sur 2`)}
          </p>

          <h1>
            {initial
              ? t("Edit company", "Modifier l'entreprise")
              : t("Add company", "Ajouter une entreprise")}
          </h1>

          <p>
            {step === 1
              ? t(
                  "Register the legal entity and its business activity.",
                  "Enregistrez l'entité juridique et son activité."
                )
              : t(
                  "Declare the company's accounting and reporting preferences.",
                  "Déclarez les paramètres comptables de l'entreprise."
                )}
          </p>
        </div>

        <button
          type="button"
          className="db-secondary-button"
          onClick={onCancel}
        >
          {t("Cancel", "Annuler")}
        </button>
      </div>

      <div className="co-form-progress">
        <span className={step === 1 ? "co-step-active" : ""}>
          {step === 2 ? "✓" : "1"} ·{" "}
          {t("Company classification", "Classification")}
        </span>

        <ArrowRight size={18} />

        <span className={step === 2 ? "co-step-active" : ""}>
          2 · {t("Accounting configuration", "Configuration comptable")}
        </span>
      </div>

      <form className="db-card co-company-form" onSubmit={submit}>
        {step === 1 ? (
          <>
            <h2>
              {t("Company information", "Informations de l'entreprise")}
            </h2>

            <div className="co-form-grid">
              {input(
                "legalName",
                t("Legal company name", "Dénomination sociale"),
                t("Registered company name", "Nom officiel"),
                true
              )}

              {select(
                "country",
                t("Country of registration", "Pays d'immatriculation"),
                getCountries(language),
                true
              )}

              {select(
                "industry",
                t("Industry", "Secteur d'activité"),
                industries,
                true
              )}

              {draft.industry === "other"
                ? input(
                    "industryOther",
                    t("Specify industry", "Précisez le secteur"),
                    "",
                    true
                  )
                : select(
                    "subsector",
                    t("Subsector", "Sous-secteur"),
                    [
                      ...(subsectors[draft.industry] ?? []),
                      option("other", "Other", "Autre"),
                      UNKNOWN,
                    ],
                    false,
                    !draft.industry || draft.industry === "unknown"
                  )}

              {select(
                "legalStructure",
                t("Legal structure", "Forme juridique"),
                legalStructures
              )}

              {draft.legalStructure === "other" &&
                input(
                  "legalStructureOther",
                  t("Specify legal structure", "Précisez la forme juridique"),
                  "",
                  true
                )}

              {select(
                "companySize",
                t("Number of employees", "Nombre de salariés"),
                companySizes
              )}

              {select(
                "listingStatus",
                t("Listing status", "Statut de cotation"),
                listingStatuses
              )}
            </div>

            <div className="db-divider" />

            <div className="co-section-heading">
              <div>
                <h2>
                  {t("Registration identifiers", "Identifiants légaux")}
                </h2>

                <p>
                  {t("Optional — multiple identifiers supported.", "Facultatif — plusieurs identifiants possibles.")}
                </p>
              </div>

              <button
                type="button"
                className="db-secondary-button"
                onClick={() =>
                  setDraft((old) => ({
                    ...old,
                    identifiers: [
                      ...old.identifiers,
                      { type: "", value: "" },
                    ],
                  }))
                }
              >
                <Plus size={16} />
                {t("Add identifier", "Ajouter")}
              </button>
            </div>

            {draft.identifiers.map((item, index) => (
              <div className="co-identifier-row" key={index}>
                <label className="co-field">
                  <span>{t("Identifier type", "Type d'identifiant")}</span>

                  <select
                    value={item.type}
                    required
                    onChange={(e) =>
                      changeIdentifier(index, "type", e.target.value)
                    }
                  >
                    <option value="">
                      {t("Select type", "Sélectionner")}
                    </option>

                    {identifierTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type[language]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="co-field">
                  <span>{t("Identifier value", "Identifiant")}</span>

                  <input
                    value={item.value}
                    required
                    maxLength={100}
                    onChange={(e) =>
                      changeIdentifier(index, "value", e.target.value)
                    }
                  />
                </label>

                <button
                  type="button"
                  className="co-delete-button"
                  aria-label={t("Remove identifier", "Supprimer l'identifiant")}
                  onClick={() =>
                    setDraft((old) => ({
                      ...old,
                      identifiers: old.identifiers.filter(
                        (_, position) => position !== index
                      ),
                    }))
                  }
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="co-policy">
              <ShieldCheck size={23} />

              <p>
                {t(
                  "Declared accounting preferences remain unverified until checked against the financial statements for each reporting period.",
                  "Les paramètres comptables déclarés restent non vérifiés jusqu'au contrôle des états financiers de chaque période."
                )}
              </p>
            </div>

            <h2>
              {t("Accounting & reporting", "Comptabilité et reporting")}
            </h2>

            <div className="co-form-grid">
              {select(
                "framework",
                t("Accounting framework", "Référentiel comptable"),
                frameworks
              )}

              {["LOCAL", "OTHER"].includes(draft.framework) &&
                input(
                  "frameworkOther",
                  t("Specify framework", "Précisez le référentiel"),
                  "",
                  true
                )}

              {select(
                "currency",
                t("Reporting currency", "Devise de présentation"),
                getCurrencies(language)
              )}

              {draft.currency === "other" &&
                input(
                  "currencyOther",
                  t("Currency code", "Code de devise"),
                  "ISO 4217",
                  true
                )}

              {select(
                "fiscalMonth",
                t("Fiscal year starting month", "Mois de début d'exercice"),
                getFiscalMonths(language)
              )}

              {select(
                "frequency",
                t("Reporting frequency", "Fréquence des rapports"),
                frequencies
              )}

              {select(
                "units",
                t("Reporting units", "Unités de présentation"),
                reportingUnits
              )}

              {select(
                "scope",
                t("Reporting scope", "Périmètre comptable"),
                [
                  ...reportingScopes,
                  option(
                    "both",
                    "Individual and consolidated",
                    "Individuel et consolidé"
                  ),
                ]
              )}
            </div>
          </>
        )}

        {error && (
          <p className="co-error" role="alert">
            {error}
          </p>
        )}

        <div className="co-form-footer">
          <button
            type="button"
            className="db-secondary-button"
            onClick={() => {
              if (step === 2) {
                setStep(1);
                setError("");
              } else {
                onCancel();
              }
            }}
          >
            {step === 2 && <ArrowLeft size={17} />}

            {step === 2
              ? t("Previous", "Précédent")
              : t("Cancel", "Annuler")}
          </button>

          <button
            type="submit"
            className="db-primary-button"
          >
            {step === 1
              ? t("Continue to accounting", "Continuer")
              : t("Save company", "Enregistrer")}

            {step === 1
              ? <ArrowRight size={17} />
              : <Check size={17} />}
          </button>
        </div>
      </form>
    </div>
  );
}
