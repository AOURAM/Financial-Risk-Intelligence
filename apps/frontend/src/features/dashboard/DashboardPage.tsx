import { X } from "lucide-react";
import AppLayout from "../../components/layout/AppLayout";
import { useDashboardWorkspace, type DashboardProps } from "./useDashboardWorkspace";
import RecentActivity from "./components/RecentActivity";
import DataQualityAndAttention from "./components/DataQualityAndAttention";
import FinancialCharts from "./components/FinancialCharts";
import DashboardMetrics from "./components/DashboardMetrics";
import ExecutiveSummary from "./components/ExecutiveSummary";

export default function DashboardPage({ section = "overview", renderContent }: DashboardProps) {
  const context = useDashboardWorkspace({ section, renderContent });
  const { language, selectedMetric, setSelectedMetric, t } = context;
  return (
    <AppLayout context={context}>
      {renderContent ? (
            renderContent(language)
          ) : (
            <>
              {/* EXECUTIVE SUMMARY */}

              <ExecutiveSummary context={context} />

              {/* THREE KPI CARDS */}

              <DashboardMetrics context={context} />

              {selectedMetric && (
                <article className="db-card db-metric-details">
                  <div className="db-card-header">
                    <h2>{selectedMetric.label[language]}</h2>

                    <button
                      className="db-icon-button"
                      onClick={() => setSelectedMetric(null)}
                      aria-label={t("Close", "Fermer")}
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <p>{selectedMetric.explanation[language]}</p>
                  <p className="db-formula">
                    {selectedMetric.formula[language]}
                  </p>
                  <small>{selectedMetric.source[language]}</small>
                </article>
              )}

              {/* FINANCIAL CHARTS */}

              <FinancialCharts context={context} />

              {/* DATA QUALITY AND ATTENTION CENTER */}

              <DataQualityAndAttention context={context} />

              {/* RECENT ACTIVITY */}

              <RecentActivity context={context} />
            </>
          )}
    </AppLayout>
  );
}
