import DashboardPage from "../../dashboard/DashboardPage";
import type { Language } from "../../dashboard/dashboardData";
import { useFinancialHealthWorkspace } from "./useFinancialHealthWorkspace";
import FinancialHealthHeader from "./components/FinancialHealthHeader";
import FinancialHealthEmptyState from "./components/FinancialHealthEmptyState";
import FinancialHealthSummary from "./components/FinancialHealthSummary";
import FinancialHealthMetrics from "./components/FinancialHealthMetrics";
import FinancialHealthCharts from "./components/FinancialHealthCharts";
import FinancialHealthIndicators from "./components/FinancialHealthIndicators";
import FinancialHealthReadiness from "./components/FinancialHealthReadiness";
import "./financial-health.css";
import "../diagnostic-refinement.css";

export default function FinancialHealthPage() {
  return (
    <DashboardPage
      section="financial-health"
      renderContent={(language) => (
        <FinancialHealthWorkspace language={language} />
      )}
    />
  );
}

function FinancialHealthWorkspace({ language }: { language: Language }) {
  const workspace = useFinancialHealthWorkspace(language);
  return (
    <div className="fri-financial-health fri-refined-diagnostic">
      <FinancialHealthHeader workspace={workspace} />
      {workspace.mode === "empty" ? (
        <FinancialHealthEmptyState workspace={workspace} />
      ) : (
        <>
          <FinancialHealthSummary workspace={workspace} />
          <FinancialHealthMetrics workspace={workspace} />
          <FinancialHealthCharts workspace={workspace} />
          <FinancialHealthIndicators workspace={workspace} />
          <FinancialHealthReadiness workspace={workspace} />
        </>
      )}
      
    </div>
  );
}
