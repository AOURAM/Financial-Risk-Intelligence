
import { useSyncExternalStore } from "react";
import type {
  OnboardingResult,
} from "../onboarding/onboardingData";

export type CompanyIdentifier = {
  type: string;
  value: string;
};

export type CompanyDraft = {
  legalName: string;
  country: string;
  industry: string;
  industryOther: string;
  subsector: string;
  legalStructure: string;
  legalStructureOther: string;
  companySize: string;
  listingStatus: string;

  framework: string;
  frameworkOther: string;
  currency: string;
  currencyOther: string;
  fiscalMonth: string;
  frequency: string;
  units: string;
  scope: string;

  identifiers: CompanyIdentifier[];
};

export type Company = CompanyDraft & {
  id: string;
  status: "active" | "archived";
  verificationStatus: "unverified" | "verified";
  createdAt: string;
  updatedAt: string;
  documentCount: number;
  validatedDocumentCount: number;
  availableDiagnostics: number;
  latestPeriod: string | null;
  isDemo: boolean;
};

export const emptyCompany: CompanyDraft = {
  legalName: "",
  country: "",
  industry: "",
  industryOther: "",
  subsector: "",
  legalStructure: "",
  legalStructureOther: "",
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
  identifiers: [],
};

type CompanyState = {
  companies: Company[];
  selectedCompanyId: string | null;
};

let state: CompanyState = {
  companies: [],
  selectedCompanyId: null,
};

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function publish(next: CompanyState) {
  state = next;
  listeners.forEach((listener) => listener());
}

export function useCompanyStore() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getSnapshot
  );
}

export function addCompany(draft: CompanyDraft): Company {
  const now = new Date().toISOString();

  const company: Company = {
    ...draft,
    legalName: draft.legalName.trim(),
    identifiers: draft.identifiers.map((item) => ({
      type: item.type,
      value: item.value.trim(),
    })),
    id: crypto.randomUUID(),
    status: "active",
    verificationStatus: "unverified",
    createdAt: now,
    updatedAt: now,
    documentCount: 0,
    validatedDocumentCount: 0,
    availableDiagnostics: 0,
    latestPeriod: null,
    isDemo: false,
  };

  publish({
    companies: [...state.companies, company],
    selectedCompanyId: state.selectedCompanyId ?? company.id,
  });

  return company;
}

export function updateCompany(
  id: string,
  draft: CompanyDraft
) {
  publish({
    ...state,
    companies: state.companies.map((company) => {
      if (
        company.id !== id ||
        company.status === "archived"
      ) {
        return company;
      }

      return {
        ...company,
        ...draft,
        legalName: draft.legalName.trim(),
        verificationStatus: "unverified",
        updatedAt: new Date().toISOString(),
      };
    }),
  });
}

export function archiveCompany(id: string) {
  publish({
    companies: state.companies.map((company) =>
      company.id === id
        ? {
            ...company,
            status: "archived",
            updatedAt: new Date().toISOString(),
          }
        : company
    ),
    selectedCompanyId:
      state.selectedCompanyId === id
        ? null
        : state.selectedCompanyId,
  });
}

export function restoreCompany(id: string) {
  publish({
    ...state,
    companies: state.companies.map((company) =>
      company.id === id
        ? {
            ...company,
            status: "active",
            updatedAt: new Date().toISOString(),
          }
        : company
    ),
  });
}

export function selectCompany(id: string) {
  const company = state.companies.find(
    (item) =>
      item.id === id &&
      item.status === "active"
  );

  if (!company) return;

  publish({
    ...state,
    selectedCompanyId: id,
  });
}

let onboardingCompanyId: string | null = null;

export function saveOnboardingCompany(
  result: OnboardingResult
) {
  if (result.status !== "completed") return;

  const values = result.values;

  const draft: CompanyDraft = {
    legalName: values.legalName ?? "",
    country: values.country ?? "",
    industry: values.industry ?? "",
    industryOther: values.industryOther ?? "",
    subsector: values.subsector ?? "",
    legalStructure: values.legalStructure ?? "",
    legalStructureOther: values.legalStructureOther ?? "",
    companySize: values.companySize ?? "",
    listingStatus: values.listingStatus ?? "",
    framework: values.framework ?? "",
    frameworkOther: values.frameworkOther ?? "",
    currency: values.currency ?? "",
    currencyOther: values.currencyOther ?? "",
    fiscalMonth: values.fiscalMonth ?? "",
    frequency: values.frequency ?? "",
    units: values.units ?? "",
    scope: values.scope ?? "",
    identifiers:
      values.identifierType && values.identifierValue
        ? [
            {
              type: values.identifierType,
              value: values.identifierValue,
            },
          ]
        : [],
  };

  if (!draft.legalName || !draft.country) return;

  if (onboardingCompanyId) {
    updateCompany(onboardingCompanyId, draft);
    selectCompany(onboardingCompanyId);
  } else {
    const company = addCompany(draft);

    onboardingCompanyId = company.id;
    selectCompany(company.id);
  }
}

/* Fictional preview records — never mixed with real records */

export const demoCompanies: Company[] = [
  {
    ...emptyCompany,
    id: "demo-atlas",
    legalName: "Atlas Precision Industries SARL",
    country: "MA",
    industry: "manufacturing",
    subsector: "machinery",
    legalStructure: "limited_liability",
    companySize: "51-250",
    listingStatus: "unlisted",
    framework: "CGNC",
    currency: "MAD",
    fiscalMonth: "01",
    frequency: "annual",
    units: "millions",
    scope: "individual",
    identifiers: [
      { type: "OTHER", value: "DEMO-MA-001" },
    ],
    status: "active",
    verificationStatus: "verified",
    createdAt: "2026-12-10T10:00:00Z",
    updatedAt: "2026-12-18T10:00:00Z",
    documentCount: 8,
    validatedDocumentCount: 6,
    availableDiagnostics: 4,
    latestPeriod: "FY 2025",
    isDemo: true,
  },
  {
    ...emptyCompany,
    id: "demo-nordic",
    legalName: "Nordic MedTech GmbH",
    country: "DE",
    industry: "healthcare",
    subsector: "other",
    legalStructure: "limited_liability",
    companySize: "51-250",
    listingStatus: "unlisted",
    framework: "IFRS",
    currency: "EUR",
    fiscalMonth: "01",
    frequency: "annual",
    units: "thousands",
    scope: "individual",
    identifiers: [
      { type: "OTHER", value: "DEMO-DE-001" },
    ],
    status: "active",
    verificationStatus: "unverified",
    createdAt: "2026-12-12T10:00:00Z",
    updatedAt: "2026-12-18T10:00:00Z",
    documentCount: 6,
    validatedDocumentCount: 4,
    availableDiagnostics: 2,
    latestPeriod: "FY 2025",
    isDemo: true,
  },
  {
    ...emptyCompany,
    id: "demo-meridian",
    legalName: "Meridian Agri-Supply Ltd",
    country: "GB",
    industry: "agriculture",
    subsector: "farming",
    legalStructure: "limited_liability",
    companySize: "11-50",
    listingStatus: "unlisted",
    framework: "unknown",
    currency: "GBP",
    status: "active",
    verificationStatus: "unverified",
    createdAt: "2026-12-15T10:00:00Z",
    updatedAt: "2026-12-15T10:00:00Z",
    documentCount: 0,
    validatedDocumentCount: 0,
    availableDiagnostics: 0,
    latestPeriod: null,
    isDemo: true,
  },
];
