import { Routes, Route } from "react-router-dom";

import LandingPage from "../features/landing/LandingPage";
import LoginPage from "../features/authentication/LoginPage";
import SignUpPage from "../features/authentication/SignUpPage";
import OnboardingPage from "../features/onboarding/OnboardingPage";

import DashboardPage from "../features/dashboard/DashboardPage";
import CompaniesPage from "../features/companies/CompaniesPage";
import DocumentsPage from "../features/documents/DocumentsPage";

import FinancialHealthPage from "../features/diagnostics/financial-health/FinancialHealthPage";
import CreditRiskPage from "../features/diagnostics/credit-risk/CreditRiskPage";
import FraudDetectionPage from "../features/diagnostics/fraud-detection/FraudDetectionPage";
import CashFlowPage from "../features/diagnostics/cash-flow/CashFlowPage";
import BankruptcyRiskPage from "../features/diagnostics/bankruptcy-risk/BankruptcyRiskPage";

import HistoricalAnalysisPage from "../features/historical-analysis/HistoricalAnalysisPage";

import SimulatorPage from "../features/simulator/SimulatorPage";

import ProfilePage from "../features/profile/ProfilePage";
import SettingsPage from "../features/settings/SettingsPage";
import HelpSupportPage from "../features/help-support/HelpSupportPage";

import ReportsPage from "../features/reports/ReportsPage";

import ContractRiskPage from "../features/contract-risk/ContractRiskPage";

export default function AppRoutes() {
  return (
    <Routes>

      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/signup" element={<SignUpPage />} />

      <Route path="/onboarding" element={<OnboardingPage />} />

      <Route path="/dashboard" element={<DashboardPage />} />

      <Route path="/companies" element={<CompaniesPage />} />

      <Route path="/documents" element={<DocumentsPage />} />

      <Route path="/historical-analysis" element={<HistoricalAnalysisPage />} />

      <Route path="/simulator" element={<SimulatorPage />} />

      <Route path="/contract-risk" element={<ContractRiskPage />} />

      <Route path="/reports" element={<ReportsPage />} />

      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/help-support" element={<HelpSupportPage />} />

      <Route
        path="/diagnostics/financial-health"
        element={<FinancialHealthPage />}
      />

      <Route
        path="/diagnostics/credit-risk"
        element={<CreditRiskPage />}
      />

      <Route
        path="/diagnostics/fraud-detection"
        element={<FraudDetectionPage />}
      />

      <Route
        path="/diagnostics/cash-flow"
        element={<CashFlowPage />}
      />

      <Route
        path="/diagnostics/bankruptcy-risk"
        element={<BankruptcyRiskPage />}
      />

    </Routes>
  );
}
