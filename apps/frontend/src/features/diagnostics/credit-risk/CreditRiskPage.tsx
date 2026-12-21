import DashboardPage from "../../dashboard/DashboardPage";
import type { Language } from "../../dashboard/dashboardData";
import { useCreditRiskWorkspace } from "./useCreditRiskWorkspace";
import CreditRiskHeader from "./components/CreditRiskHeader";
import CreditRiskEmptyState from "./components/CreditRiskEmptyState";
import CreditRiskSummary from "./components/CreditRiskSummary";
import CreditRiskMetrics from "./components/CreditRiskMetrics";
import CreditRiskCharts from "./components/CreditRiskCharts";
import CreditRiskIndicators from "./components/CreditRiskIndicators";
import CreditRiskReadiness from "./components/CreditRiskReadiness";
import "../financial-health/financial-health.css";
import "./credit-risk.css";
import "../diagnostic-refinement.css";

export default function CreditRiskPage() {
  return (
    <DashboardPage
      section="credit-risk"
      renderContent={language => (
        <CreditRiskWorkspace language={language} />
      )}
    />
  );
}

function CreditRiskWorkspace({ language }: { language: Language }) {
  const workspace = useCreditRiskWorkspace(language);
  return (
    <div className="fri-financial-health fri-credit-risk fri-refined-diagnostic">
      <CreditRiskHeader workspace={workspace} />
      {workspace.mode === "empty" ? (
        <CreditRiskEmptyState workspace={workspace} />
      ) : (
        <>
          <CreditRiskSummary workspace={workspace} />
          <CreditRiskMetrics workspace={workspace} />
          <CreditRiskCharts workspace={workspace} />
          <CreditRiskIndicators workspace={workspace} />
          <CreditRiskReadiness workspace={workspace} />
        </>
      )}
      
    </div>
  );
}
