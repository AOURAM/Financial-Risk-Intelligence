import DashboardPage from "../../dashboard/DashboardPage";
import type { Language } from "../../dashboard/dashboardData";
import { useFraudWorkspace } from "./useFraudWorkspace";
import FraudHeader from "./components/FraudHeader";
import FraudEmptyState from "./components/FraudEmptyState";
import FraudSummary from "./components/FraudSummary";
import FraudMetrics from "./components/FraudMetrics";
import FraudCharts from "./components/FraudCharts";
import FraudReview from "./components/FraudReview";
import FraudEvidence from "./components/FraudEvidence";
import "../financial-health/financial-health.css";
import "./fraud-detection.css";
import "../diagnostic-refinement.css";

export default function FraudDetectionPage() {
  return (
    <DashboardPage
      section="fraud-detection"
      renderContent={language => (
        <FraudWorkspace language={language} />
      )}
    />
  );
}

function FraudWorkspace({ language }: { language: Language }) {
  const workspace = useFraudWorkspace(language);
  return (
    <div className="fri-financial-health fri-fraud fri-refined-diagnostic">
      <FraudHeader workspace={workspace} />
      {workspace.mode === "empty" ? (
        <FraudEmptyState workspace={workspace} />
      ) : (
        <>
          <FraudSummary workspace={workspace} />
          <FraudMetrics workspace={workspace} />
          <FraudCharts workspace={workspace} />
          <FraudReview workspace={workspace} />
        </>
      )}
      <FraudEvidence workspace={workspace} />
    </div>
  );
}
