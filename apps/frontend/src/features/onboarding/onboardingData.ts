
export type Language = "en" | "fr";

export type Option = {
  value: string;
  en: string;
  fr: string;
  description?: [string, string];
};

export const option = (
  value: string,
  en: string,
  fr: string,
  description?: [string, string]
): Option => ({
  value,
  en,
  fr,
  description,
});

export const UNKNOWN = option(
  "unknown",
  "I don't know",
  "Je ne sais pas"
);

export const roles = [
  option("accountant", "Accountant", "Comptable"),
  option("financial_analyst", "Financial analyst", "Analyste financier"),
  option("business_owner", "Business owner", "Dirigeant d'entreprise"),
  option("consultant", "Consultant", "Consultant"),
  option("risk_analyst", "Risk analyst", "Analyste des risques"),
  option("other", "Other", "Autre"),
];

export const organizationTypes = [
  option("accounting_firm", "Accounting firm", "Cabinet comptable"),
  option("company", "Company", "Entreprise"),
  option("financial_institution", "Financial institution", "Institution financière"),
  option("advisory_firm", "Advisory firm", "Cabinet de conseil"),
  option("independent", "Independent professional", "Professionnel indépendant"),
  option("other", "Other", "Autre"),
];

export const workingContexts = [
  option(
    "internal",
    "Internal finance team",
    "Équipe financière interne",
    ["Review your own company", "Analyser votre propre entreprise"]
  ),
  option(
    "external",
    "External advisor",
    "Conseiller externe",
    ["Review client companies", "Analyser les entreprises clientes"]
  ),
  option("both", "Both", "Les deux"),
];

export const portfolioScopes = [
  option("single", "One company", "Une entreprise"),
  option("multiple", "Multiple companies", "Plusieurs entreprises"),
  UNKNOWN,
];

export const industries = [
  option("manufacturing", "Manufacturing & industrials", "Industrie manufacturière"),
  option("financial_services", "Financial services", "Services financiers"),
  option("technology", "Technology & software", "Technologie et logiciels"),
  option("retail", "Retail & consumer goods", "Commerce et biens de consommation"),
  option("construction", "Construction & real estate", "BTP et immobilier"),
  option("energy", "Energy & utilities", "Énergie et services publics"),
  option("transport", "Transport & logistics", "Transport et logistique"),
  option("agriculture", "Agriculture & food", "Agriculture et agroalimentaire"),
  option("healthcare", "Healthcare", "Santé"),
  option("hospitality", "Tourism & hospitality", "Tourisme et hôtellerie"),
  option("professional_services", "Professional services", "Services professionnels"),
  option("other", "Other industry", "Autre secteur"),
  UNKNOWN,
];

export const subsectors: Record<string, Option[]> = {
  manufacturing: [
    option("machinery", "Equipment & machinery", "Équipements et machines"),
    option("automotive", "Automotive", "Automobile"),
    option("aerospace", "Aerospace", "Aéronautique"),
    option("textiles", "Textiles", "Textile"),
    option("chemicals", "Chemicals & materials", "Chimie et matériaux"),
  ],
  financial_services: [
    option("banking", "Banking", "Banque"),
    option("insurance", "Insurance", "Assurance"),
    option("investment", "Investment services", "Services d'investissement"),
    option("fintech", "Fintech", "Fintech"),
  ],
  technology: [
    option("software", "Software", "Logiciels"),
    option("saas", "SaaS & cloud", "SaaS et cloud"),
    option("it_services", "IT services", "Services informatiques"),
    option("telecommunications", "Telecommunications", "Télécommunications"),
  ],
  retail: [
    option("wholesale", "Wholesale", "Commerce de gros"),
    option("retail_stores", "Retail stores", "Commerce de détail"),
    option("ecommerce", "E-commerce", "Commerce électronique"),
  ],
  construction: [
    option("building", "Building & construction", "Bâtiment et construction"),
    option("property", "Real estate", "Immobilier"),
  ],
  energy: [
    option("renewable", "Renewable energy", "Énergies renouvelables"),
    option("utilities", "Utilities", "Services publics"),
    option("oil_gas", "Oil & gas", "Pétrole et gaz"),
  ],
  transport: [
    option("freight", "Freight", "Transport de marchandises"),
    option("logistics", "Supply chain & logistics", "Chaîne logistique"),
  ],
  agriculture: [
    option("farming", "Farming", "Exploitation agricole"),
    option("food_processing", "Food processing", "Transformation alimentaire"),
  ],
  healthcare: [
    option("medical_services", "Medical services", "Services médicaux"),
    option("pharmaceuticals", "Pharmaceuticals", "Industrie pharmaceutique"),
  ],
  hospitality: [
    option("hotels", "Hotels", "Hôtels"),
    option("restaurants", "Restaurants", "Restaurants"),
    option("travel", "Travel services", "Services de voyage"),
  ],
  professional_services: [
    option("accounting", "Accounting", "Comptabilité"),
    option("consulting", "Consulting", "Conseil"),
    option("legal_services", "Legal services", "Services juridiques"),
  ],
};

export const legalStructures = [
  option("limited_liability", "Limited liability company (SARL / LLC)", "Société à responsabilité limitée (SARL / LLC)"),
  option("joint_stock", "Joint-stock company (SA)", "Société anonyme (SA)"),
  option("simplified_joint_stock", "Simplified joint-stock company (SAS)", "Société par actions simplifiée (SAS)"),
  option("sole_proprietorship", "Sole proprietorship", "Entreprise individuelle"),
  option("partnership", "Partnership", "Société de personnes"),
  option("other", "Other legal structure", "Autre forme juridique"),
  UNKNOWN,
];

export const identifierTypes = [
  option("ICE", "ICE — Morocco", "ICE — Maroc"),
  option("RC", "Commercial register (RC)", "Registre du commerce (RC)"),
  option("LEI", "Legal Entity Identifier (LEI)", "Identifiant d'entité juridique (LEI)"),
  option("SIREN", "SIREN — France", "SIREN — France"),
  option("EIN", "EIN — United States", "EIN — États-Unis"),
  option("CR", "Commercial registration (CR)", "Immatriculation commerciale (CR)"),
  option("OTHER", "Other identifier", "Autre identifiant"),
];

export const companySizes = [
  option("0", "0", "0"),
  option("1-10", "1–10", "1–10"),
  option("11-50", "11–50", "11–50"),
  option("51-250", "51–250", "51–250"),
  option("251-1000", "251–1,000", "251–1 000"),
  option("1001+", "1,001+", "1 001+"),
  UNKNOWN,
];

export const listingStatuses = [
  option("unlisted", "Unlisted company", "Société non cotée"),
  option("listed", "Listed company", "Société cotée"),
  UNKNOWN,
];

export const frameworks = [
  option("IFRS", "IFRS", "IFRS", [
    "International Financial Reporting Standards",
    "Normes internationales d'information financière",
  ]),
  option("CGNC", "CGNC", "CGNC", [
    "Moroccan General Accounting Code",
    "Code général de la normalisation comptable",
  ]),
  option("US_GAAP", "US GAAP", "US GAAP", [
    "US accounting standards",
    "Normes comptables américaines",
  ]),
  option("LOCAL", "Local accounting standards", "Normes comptables locales", [
    "PCG, SYSCOHADA or national GAAP",
    "PCG, SYSCOHADA ou référentiel national",
  ]),
  option("OTHER", "Other", "Autre", [
    "Other accounting framework",
    "Autre référentiel comptable",
  ]),
  option("unknown", "I don't know", "Je ne sais pas", [
    "To be identified during document review",
    "À identifier lors de la revue documentaire",
  ]),
];

export const frequencies = [
  option("annual", "Annual", "Annuelle"),
  option("semi_annual", "Semi-annual", "Semestrielle"),
  option("quarterly", "Quarterly", "Trimestrielle"),
  option("monthly", "Monthly", "Mensuelle"),
  option("other", "Other", "Autre"),
  UNKNOWN,
];

export const reportingUnits = [
  option("units", "Units", "Unités"),
  option("thousands", "Thousands", "Milliers"),
  option("millions", "Millions", "Millions"),
  UNKNOWN,
];

export const reportingScopes = [
  option("consolidated", "Consolidated", "Consolidés", [
    "Parent company and subsidiaries combined",
    "Société mère et filiales regroupées",
  ]),
  option("individual", "Individual statements", "Comptes individuels", [
    "Standalone legal entity accounts",
    "Comptes propres à une entité juridique",
  ]),
  option("unknown", "I don't know", "Je ne sais pas", [
    "Verify when documents are uploaded",
    "À vérifier lors de l'importation des documents",
  ]),
];

const countryCodes = `
AF AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ
BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI
CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ
DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR
GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY
HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT
JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU
MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM
NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM
PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW
BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY
TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ
VU VE VN VG VI WF EH YE ZM ZW
`.trim().split(/\s+/);

export function getCountries(language: Language): Option[] {
  const names = new Intl.DisplayNames([language], { type: "region" });

  return countryCodes
    .map((code) => {
      const label = `${names.of(code) ?? code} (${code})`;
      return option(code, label, label);
    })
    .sort((a, b) => a[language].localeCompare(b[language], language));
}

const currencyCodes = [
  "MAD", "EUR", "USD", "GBP", "CAD", "CHF",
  "AED", "SAR", "QAR", "KWD", "BHD", "OMR",
  "CNY", "JPY", "HKD", "SGD", "INR",
  "XOF", "XAF", "EGP", "TND", "DZD",
  "ZAR", "NGN", "KES", "AUD", "BRL",
];

export function getCurrencies(language: Language): Option[] {
  const names = new Intl.DisplayNames([language], {
    type: "currency",
  });

  return [
    ...currencyCodes.map((code) => {
      const label = `${code} — ${names.of(code) ?? code}`;
      return option(code, label, label);
    }),
    option("other", "Other currency", "Autre devise"),
    UNKNOWN,
  ];
}

export function getFiscalMonths(language: Language): Option[] {
  const formatter = new Intl.DateTimeFormat(language, {
    month: "long",
    timeZone: "UTC",
  });

  return [
    ...Array.from({ length: 12 }, (_, index) => {
      const value = String(index + 1).padStart(2, "0");
      const name = formatter.format(
        new Date(Date.UTC(2026, index, 1))
      );
      return option(value, name, name);
    }),
    UNKNOWN,
  ];
}

export const initialValues = {
  role: "",
  organizationType: "",
  workingContext: "",
  portfolioScope: "",
  legalName: "",
  country: "",
  industry: "",
  industryOther: "",
  subsector: "",
  legalStructure: "",
  legalStructureOther: "",
  identifierType: "",
  identifierValue: "",
  companySize: "",
  listingStatus: "",
  framework: "",
  frameworkOther: "",
  currency: "",
  currencyOther: "",
  fiscalMonth: "",
  frequency: "",
  units: "",
  scope: "",
};

export type OnboardingValues = typeof initialValues;
export type FieldKey = keyof OnboardingValues;

export type OnboardingResult = {
  status: "completed" | "skipped";
  verificationStatus: "unverified";
  language: Language;
  values: Record<FieldKey, string | null>;
};
