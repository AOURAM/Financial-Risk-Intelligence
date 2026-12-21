

import { AlertCircle, X } from "lucide-react";
import DashboardPage from "../dashboard/DashboardPage";

import type { Language } from "../onboarding/onboardingData";

import "./companies.css";
import { useCompanyWorkspace } from "./useCompanyWorkspace";

import CompanyProfile from "./components/CompanyProfile";
import CompanyPortfolio from "./components/CompanyPortfolio";
import CompanyEditor from "./components/CompanyEditor";

function CompanyWorkspace({
  language,
}: {
  language: Language;
}) {
 const context = useCompanyWorkspace({ language });
 const { notice, setNotice, t } = context;
 return (
    <div className="co-page">

      {notice && (
        <div className="db-notice" role="status">
          <AlertCircle size={19} />
          <p>{notice}</p>

          <button
            type="button"
            className="db-icon-button"
            aria-label={t("Dismiss", "Fermer")}
            onClick={() => setNotice("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* ADD / EDIT COMPANY */}

      <CompanyEditor context={context} />

      {/* COMPANY PORTFOLIO */}

      <CompanyPortfolio context={context} />

      {/* INDIVIDUAL COMPANY PROFILE */}

      <CompanyProfile context={context} />
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <DashboardPage
      section="companies"
      renderContent={(language) => (
        <CompanyWorkspace language={language} />
      )}
    />
  );
}
