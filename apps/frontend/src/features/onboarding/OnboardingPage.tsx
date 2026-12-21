
import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Building2,
  ShieldCheck,
  Info,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import Brand from "../../components/ui/Brand";

import {
  initialValues,
  roles,
  organizationTypes,
  workingContexts,
  portfolioScopes,
  industries,
  subsectors,
  legalStructures,
  identifierTypes,
  companySizes,
  listingStatuses,
  frameworks,
  frequencies,
  reportingUnits,
  reportingScopes,
  getCountries,
  getCurrencies,
  getFiscalMonths,
  option,
  UNKNOWN,
} from "./onboardingData";

import type {
  Language,
  Option,
  FieldKey,
  OnboardingValues,
  OnboardingResult,
} from "./onboardingData";

import "./onboarding.css";

type Errors = Partial<Record<FieldKey, string>>;

type FieldProps = {
  name: FieldKey;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options?: Option[];
  language: Language;
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  maxLength?: number;
  disabled?: boolean;
};

function Field({
  name,
  label,
  value,
  onChange,
  options,
  language,
  placeholder,
  error,
  hint,
  required = false,
  maxLength = 200,
  disabled = false,
}: FieldProps) {
  const id = `ob-${name}`;

  return (
    <div className="ob-field">
      <label htmlFor={id} className="ob-label">
        {label}
        {required && <span className="ob-required"> *</span>}
      </label>

      {options ? (
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`ob-input ${error ? "ob-input-error" : ""}`}
        >
          <option value="" disabled>
            {placeholder ??
              (language === "en" ? "Select an option" : "Sélectionner")}
          </option>

          {!required && (
            <option value="">
              {language === "en" ? "None" : "Aucun"}
            </option>
          )}

          {options.map((item) => (
            <option key={item.value} value={item.value}>
              {item[language]}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          className={`ob-input ${error ? "ob-input-error" : ""}`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        />
      )}

      {hint && (
        <small id={`${id}-hint`} className="ob-hint">
          {hint}
        </small>
      )}

      {error && (
        <small id={`${id}-error`} className="ob-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

type ChoiceProps = {
  name: FieldKey;
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  language: Language;
  error?: string;
  columns?: number;
  compact?: boolean;
  hint?: string;
};

function Choices({
  name,
  label,
  value,
  options,
  onChange,
  language,
  error,
  columns = 3,
  compact = false,
  hint,
}: ChoiceProps) {
  const id = `ob-${name}`;

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      className="ob-fieldset"
      aria-describedby={error ? `${id}-error` : undefined}
      aria-invalid={Boolean(error)}
    >
      <legend className="ob-label">
        {label}
        <span className="ob-required"> *</span>
      </legend>

      {hint && <p className="ob-group-hint">{hint}</p>}

      <div
        className={[
          "ob-choices",
          `ob-cols-${columns}`,
          compact ? "ob-compact" : "",
        ].join(" ")}
      >
        {options.map((item) => (
          <label
            key={item.value}
            className={[
              "ob-choice",
              value === item.value ? "ob-selected" : "",
              error ? "ob-choice-error" : "",
            ].join(" ")}
          >
            <input
              type="radio"
              name={name}
              value={item.value}
              checked={value === item.value}
              onChange={() => onChange(item.value)}
              required
            />

            <span className="ob-choice-content">
              <strong>{item[language]}</strong>

              {item.description && (
                <small>
                  {item.description[language === "en" ? 0 : 1]}
                </small>
              )}
            </span>

            {!compact && (
              <span className="ob-radio-indicator" aria-hidden="true">
                {value === item.value && <Check size={12} />}
              </span>
            )}
          </label>
        ))}
      </div>

      {error && (
        <small id={`${id}-error`} className="ob-error" role="alert">
          {error}
        </small>
      )}
    </fieldset>
  );
}

function Notice({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="ob-notice">
      <span className="ob-notice-icon">{icon}</span>
      <div>{children}</div>
    </div>
  );
}

type OnboardingPageProps = {
  onComplete?: (result: OnboardingResult) => void;
};

export default function OnboardingPage({
  onComplete,
}: OnboardingPageProps) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("fri-language") === "fr"
        ? "fr"
        : "en";
    } catch {
      return "en";
    }
  });

  const [step, setStep] = useState(1);

  const [values, setValues] =
    useState<OnboardingValues>({ ...initialValues });

  const [errors, setErrors] = useState<Errors>({});

  const [result, setResult] =
    useState<OnboardingResult | null>(null);

  const t = (en: string, fr: string) =>
    language === "en" ? en : fr;

  useEffect(() => {
    document.documentElement.lang = language;

    try {
      localStorage.setItem("fri-language", language);
    } catch {
      // Language still works if browser storage is unavailable.
    }
  }, [language]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step, result]);

  const stepNames = [
    t("Workspace profile", "Profil professionnel"),
    t("Company classification", "Classification de l'entreprise"),
    t("Accounting setup", "Paramètres comptables"),
  ];

  const update = (key: FieldKey, value: string) => {
    setValues((previous) => {
      const next = { ...previous, [key]: value };

      if (key === "industry") {
        next.subsector = "";
        next.industryOther = "";
      }

      if (key === "legalStructure") {
        next.legalStructureOther = "";
      }

      if (key === "identifierType") {
        next.identifierValue = "";
      }

      if (key === "framework") {
        next.frameworkOther = "";
      }

      if (key === "currency") {
        next.currencyOther = "";
      }

      return next;
    });

    setErrors({});
  };

  const field = (
    name: FieldKey,
    label: string,
    settings: Partial<FieldProps> = {}
  ) => (
    <Field
      name={name}
      label={label}
      value={values[name]}
      onChange={(value) => update(name, value)}
      language={language}
      error={errors[name]}
      {...settings}
    />
  );

  const choices = (
    name: FieldKey,
    label: string,
    options: Option[],
    settings: Partial<ChoiceProps> = {}
  ) => (
    <Choices
      name={name}
      label={label}
      value={values[name]}
      onChange={(value) => update(name, value)}
      options={options}
      language={language}
      error={errors[name]}
      {...settings}
    />
  );

  const validateStep = () => {
    const nextErrors: Errors = {};

    const required = (key: FieldKey) => {
      if (!values[key].trim()) {
        nextErrors[key] = t(
          "This field is required.",
          "Ce champ est obligatoire."
        );
      }
    };

    if (step === 1) {
      required("role");
      required("organizationType");
      required("workingContext");
      required("portfolioScope");
    }

    if (step === 2) {
      required("legalName");
      required("country");
      required("industry");
      required("legalStructure");
      required("companySize");
      required("listingStatus");

      if (values.industry && values.industry !== "unknown") {
        if (values.industry !== "other") {
          required("subsector");
        } else {
          required("industryOther");
        }
      }

      if (values.legalStructure === "other") {
        required("legalStructureOther");
      }

      if (values.identifierType) {
        required("identifierValue");
      }
    }

    if (step === 3) {
      required("framework");
      required("currency");
      required("fiscalMonth");
      required("frequency");
      required("units");
      required("scope");

      if (
        values.framework === "LOCAL" ||
        values.framework === "OTHER"
      ) {
        required("frameworkOther");
      }

      if (values.currency === "other") {
        required("currencyOther");

        if (
          values.currencyOther &&
          !/^[A-Za-z]{3}$/.test(values.currencyOther.trim())
        ) {
          nextErrors.currencyOther = t(
            "Enter a three-letter currency code.",
            "Saisissez un code de devise à trois lettres."
          );
        }
      }
    }

    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0];

    if (firstError) {
      requestAnimationFrame(() => {
        document.getElementById(`ob-${firstError}`)?.focus();
      });
    }

    return Object.keys(nextErrors).length === 0;
  };

  const finish = (status: "completed" | "skipped") => {
    const normalized = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        value.trim() || null,
      ])
    ) as Record<FieldKey, string | null>;

    if (normalized.currencyOther) {
      normalized.currencyOther =
        normalized.currencyOther.toUpperCase();
    }

    const submission: OnboardingResult = {
      status,
      verificationStatus: "unverified",
      language,
      values: normalized,
    };

    setResult(submission);

    // Future backend integration goes here.
    onComplete?.(submission);
  };

  const next = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateStep()) return;

    if (step < 3) {
      setErrors({});
      setStep((current) => current + 1);
    } else {
      finish("completed");
    }
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    setErrors({});
  };

  return (
    <div className="ob-page">
      <header className="ob-header">
        <div className="ob-header-inner">
          <div className="ob-brand">
            <Brand />
          </div>

          {!result && (
            <nav
              className="ob-progress"
              aria-label={t("Onboarding progress", "Progression")}
            >
              {stepNames.map((name, index) => {
                const number = index + 1;

                return (
                  <div
                    key={number}
                    className={[
                      "ob-progress-item",
                      step === number ? "ob-current" : "",
                      step > number ? "ob-done" : "",
                    ].join(" ")}
                    aria-current={step === number ? "step" : undefined}
                  >
                    <span className="ob-step-circle">
                      {step > number ? <Check size={13} /> : number}
                    </span>
                    <span>{name}</span>
                  </div>
                );
              })}
            </nav>
          )}

          <div className="ob-header-actions">
            {!result && (
              <span className="ob-step-count">
                {t(`Step ${step} of 3`, `Étape ${step} sur 3`)}
              </span>
            )}

            <div
              className="ob-language"
              aria-label={t("Language", "Langue")}
            >
              <button
                type="button"
                className={language === "en" ? "ob-lang-active" : ""}
                onClick={() => changeLanguage("en")}
                aria-pressed={language === "en"}
              >
                EN
              </button>

              <button
                type="button"
                className={language === "fr" ? "ob-lang-active" : ""}
                onClick={() => changeLanguage("fr")}
                aria-pressed={language === "fr"}
              >
                FR
              </button>
            </div>
          </div>
        </div>
      </header>

      {result ? (
        <main className="ob-confirmation">
          <div className="ob-confirmation-icon">
            {result.status === "completed" ? (
              <CheckCircle2 size={35} />
            ) : (
              <Info size={35} />
            )}
          </div>

          <h1>
            {result.status === "completed"
              ? t("Setup complete.", "Configuration terminée.")
              : t("Setup postponed.", "Configuration reportée.")}
          </h1>

          <p>
            {result.status === "completed"
              ? t(
                  "Your company and accounting preferences are ready for future document review.",
                  "Vos informations d'entreprise et paramètres comptables sont prêts pour la revue documentaire."
                )
              : t(
                  "You can resume your questionnaire whenever you are ready during this session.",
                  "Vous pouvez reprendre votre questionnaire à tout moment pendant cette session."
                )}
          </p>

          <Notice icon={<ShieldCheck size={21} />}>
            {t(
              "Your declared information is unverified. Diagnostic calculations require validated financial documents.",
              "Vos informations déclarées ne sont pas vérifiées. Les diagnostics nécessitent des documents financiers validés."
            )}
          </Notice>

          <p className="ob-preview-note">
            {t(
              "Frontend preview: server-side saving and the dashboard are not connected yet.",
              "Aperçu frontend : l'enregistrement serveur et le tableau de bord ne sont pas encore connectés."
            )}
          </p>

          <div className="ob-confirmation-actions">
            <button
              type="button"
              className="ob-secondary"
              onClick={() => {
                setResult(null);
                setErrors({});
              }}
            >
              <ArrowLeft size={17} />
              {t("Review setup", "Revoir la configuration")}
            </button>

           <Link to="/dashboard" className="ob-primary">
  {t("Continue to dashboard", "Accéder au tableau de bord")}
  <ArrowRight size={17} />
</Link>
          </div>
        </main>
      ) : (
        <main className="ob-main">
          <section className="ob-intro">
            <p className="ob-eyebrow">
              {t("Step", "Étape")} {step} — {stepNames[step - 1]}
            </p>

            <h1>
              {step === 1 &&
                t(
                  "Tell us about your workspace",
                  "Parlez-nous de votre espace de travail"
                )}

              {step === 2 &&
                t(
                  "Classify your primary company",
                  "Classifiez votre entreprise principale"
                )}

              {step === 3 &&
                t(
                  "Configure accounting & reporting parameters",
                  "Configurez vos paramètres comptables et financiers"
                )}
            </h1>

            <p className="ob-description">
              {step === 1 &&
                t(
                  "Help FRI understand your professional context and adapt your financial review workflow.",
                  "Aidez FRI à comprendre votre contexte professionnel et à adapter votre processus d'analyse financière."
                )}

              {step === 2 &&
                t(
                  "Company classification helps identify relevant sector comparisons and candidate document mappings.",
                  "La classification de l'entreprise aide à identifier les comparaisons sectorielles et les correspondances documentaires pertinentes."
                )}

              {step === 3 &&
                t(
                  "These parameters provide context for account mappings, period comparisons and financial ratio calculations.",
                  "Ces paramètres fournissent le contexte nécessaire aux correspondances comptables, aux comparaisons de périodes et aux calculs de ratios."
                )}
            </p>
          </section>

          {step === 1 && (
            <Notice icon={<Info size={20} />}>
              {t(
                "Your professional profile helps personalize the workspace. It does not grant administrative privileges or access permissions.",
                "Votre profil professionnel permet de personnaliser votre espace. Il ne confère aucun droit administratif ni autorisation d'accès."
              )}
            </Notice>
          )}

          {step === 2 && (
            <Notice icon={<Building2 size={20} />}>
              <strong>
                {t(
                  "Managing multiple companies? ",
                  "Vous suivez plusieurs entreprises ? "
                )}
              </strong>

              {t(
                "Start with one company. Additional companies can be added later when company management is available.",
                "Commencez par une entreprise. Vous pourrez en ajouter d'autres lorsque la gestion des entreprises sera disponible."
              )}
            </Notice>
          )}

          {step === 3 && (
            <Notice icon={<ShieldCheck size={20} />}>
              <strong>
                {t(
                  "Declared settings require verification. ",
                  "Les paramètres déclarés nécessitent une vérification. "
                )}
              </strong>

              {t(
                "FRI never assumes the accounting framework from the country. All settings must be checked against uploaded financial statements.",
                "FRI ne déduit jamais le référentiel comptable du pays. Tous les paramètres doivent être vérifiés à partir des états financiers importés."
              )}
            </Notice>
          )}

          <form className="ob-form" onSubmit={next} noValidate>
            {/* STEP 1 — WORKSPACE PROFILE */}

            {step === 1 && (
              <>
                {choices(
                  "role",
                  t("What is your professional role?", "Quelle est votre fonction ?"),
                  roles
                )}

                <div className="ob-divider" />

                <div className="ob-grid-two">
                  {field(
                    "organizationType",
                    t("Organization type", "Type d'organisation"),
                    {
                      options: organizationTypes,
                      required: true,
                    }
                  )}

                  {field(
                    "portfolioScope",
                    t("Company portfolio", "Portefeuille d'entreprises"),
                    {
                      options: portfolioScopes,
                      required: true,
                    }
                  )}
                </div>

                {choices(
                  "workingContext",
                  t("How will you use FRI?", "Comment utiliserez-vous FRI ?"),
                  workingContexts
                )}
              </>
            )}

            {/* STEP 2 — COMPANY CLASSIFICATION */}

            {step === 2 && (
              <>
                <div className="ob-grid-two">
                  {field(
                    "legalName",
                    t("Legal company name", "Dénomination sociale"),
                    {
                      required: true,
                      placeholder: t(
                        "Enter the registered company name",
                        "Saisissez la dénomination officielle"
                      ),
                    }
                  )}

                  {field(
                    "country",
                    t("Country of registration", "Pays d'immatriculation"),
                    {
                      required: true,
                      options: getCountries(language),
                    }
                  )}

                  {field(
                    "industry",
                    t("Industry", "Secteur d'activité"),
                    {
                      required: true,
                      options: industries,
                    }
                  )}

                  {values.industry === "other" ? (
                    field(
                      "industryOther",
                      t("Specify the industry", "Précisez le secteur"),
                      { required: true }
                    )
                  ) : (
                    field(
                      "subsector",
                      t("Industry subsector", "Sous-secteur d'activité"),
                      {
                        required: Boolean(
                          values.industry &&
                          values.industry !== "unknown"
                        ),
                        disabled:
                          !values.industry ||
                          values.industry === "unknown",
                        options: [
                          ...(subsectors[values.industry] ?? []),
                          option("other", "Other subsector", "Autre sous-secteur"),
                          UNKNOWN,
                        ],
                      }
                    )
                  )}

                  {field(
                    "legalStructure",
                    t("Legal structure", "Forme juridique"),
                    {
                      required: true,
                      options: legalStructures,
                    }
                  )}

                  {field(
                    "identifierType",
                    t("Registration identifier type (optional)", "Type d'identifiant (facultatif)"),
                    {
                      options: identifierTypes,
                    }
                  )}

                  {values.legalStructure === "other" &&
                    field(
                      "legalStructureOther",
                      t("Specify legal structure", "Précisez la forme juridique"),
                      { required: true }
                    )}

                  {values.identifierType &&
                    field(
                      "identifierValue",
                      t("Registration identifier", "Identifiant d'immatriculation"),
                      {
                        required: true,
                        placeholder: values.identifierType,
                        maxLength: 100,
                        hint: t(
                          "Declared identifier — not verified.",
                          "Identifiant déclaré — non vérifié."
                        ),
                      }
                    )}
                </div>

                <div className="ob-divider" />

                {choices(
                  "companySize",
                  t("Company size", "Taille de l'entreprise"),
                  companySizes,
                  {
                    compact: true,
                    columns: 4,
                    hint: t(
                      "Approximate number of employees",
                      "Nombre approximatif de salariés"
                    ),
                  }
                )}

                {choices(
                  "listingStatus",
                  t("Listing status", "Statut de cotation"),
                  listingStatuses
                )}
              </>
            )}

            {/* STEP 3 — ACCOUNTING CONFIGURATION */}

            {step === 3 && (
              <>
                {choices(
                  "framework",
                  t("Accounting framework", "Référentiel comptable"),
                  frameworks,
                  {
                    hint: t(
                      "Select the accounting standard used to prepare your statements.",
                      "Sélectionnez le référentiel utilisé pour préparer vos états financiers."
                    ),
                  }
                )}

                {(values.framework === "LOCAL" ||
                  values.framework === "OTHER") &&
                  field(
                    "frameworkOther",
                    t("Specify accounting framework", "Précisez le référentiel comptable"),
                    {
                      required: true,
                      placeholder: t(
                        "e.g. PCG, SYSCOHADA, UK GAAP",
                        "Ex. PCG, SYSCOHADA, UK GAAP"
                      ),
                    }
                  )}

                <div className="ob-divider" />

                <div className="ob-grid-two">
                  {field(
                    "currency",
                    t("Reporting currency", "Devise de présentation"),
                    {
                      required: true,
                      options: getCurrencies(language),
                      hint: t(
                        "Currency used in the financial statements.",
                        "Devise utilisée dans les états financiers."
                      ),
                    }
                  )}

                  {field(
                    "fiscalMonth",
                    t("Fiscal year starting month", "Mois de début de l'exercice"),
                    {
                      required: true,
                      options: getFiscalMonths(language),
                      hint: t(
                        "Provides context for historical period comparisons.",
                        "Fournit le contexte pour les comparaisons historiques."
                      ),
                    }
                  )}

                  {values.currency === "other" &&
                    field(
                      "currencyOther",
                      t("Currency code", "Code de devise"),
                      {
                        required: true,
                        placeholder: "ISO 4217",
                        maxLength: 3,
                      }
                    )}
                </div>

                <div className="ob-grid-two">
                  {choices(
                    "frequency",
                    t("Reporting frequency", "Fréquence des rapports"),
                    frequencies,
                    { columns: 3, compact: true }
                  )}

                  {choices(
                    "units",
                    t("Reporting units", "Unités de présentation"),
                    reportingUnits,
                    { columns: 2, compact: true }
                  )}
                </div>

                {choices(
                  "scope",
                  t("Reporting scope", "Périmètre de présentation"),
                  reportingScopes
                )}
              </>
            )}

            {Object.keys(errors).length > 0 && (
              <div className="ob-form-error" role="alert">
                <AlertCircle size={18} />

                {t(
                  "Please complete the highlighted fields before continuing.",
                  "Veuillez compléter les champs indiqués avant de continuer."
                )}
              </div>
            )}

            <footer className="ob-form-footer">
              <div className="ob-skip-area">
                <button
                  type="button"
                  className="ob-skip"
                  onClick={() => finish("skipped")}
                >
                  {t("Skip for now", "Passer pour l'instant")}
                </button>

                <span>
                  {t(
                    "You can complete your profile later.",
                    "Vous pourrez compléter votre profil ultérieurement."
                  )}
                </span>
              </div>

              <div className="ob-navigation">
                {step > 1 && (
                  <button
                    type="button"
                    className="ob-secondary"
                    onClick={() => {
                      setErrors({});
                      setStep((current) => current - 1);
                    }}
                  >
                    {t("Previous", "Précédent")}
                  </button>
                )}

                <button type="submit" className="ob-primary">
                  {step === 3
                    ? t("Finish setup", "Terminer")
                    : t("Continue", "Continuer")}

                  {step === 3 ? (
                    <Check size={18} />
                  ) : (
                    <ArrowRight size={18} />
                  )}
                </button>
              </div>
            </footer>
          </form>
        </main>
      )}
    </div>
  );
}
