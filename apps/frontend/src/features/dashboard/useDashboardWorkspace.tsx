import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { metrics, performance, sampleFinancials, sampleDocuments } from "./dashboardData";
import type { Language, DashboardMode, Metric } from "./dashboardData";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";
import "./dashboard.css";

export type DashboardProps = {
  section?:
    | "overview"
    | "companies"
    | "documents"
    | "financial-health"
    | "credit-risk"
    | "fraud-detection"
    | "cash-flow"
    | "bankruptcy-risk"
    | "historical-analysis"
    | "simulator"
    | "contract-risk"
    | "reports"
    | "profile"
    | "settings"
    | "help-support";

  renderContent?: (language: Language) => ReactNode;
};

export function useDashboardWorkspace({
  section = "overview",
  renderContent,
}: DashboardProps) {

  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem("fri-language") === "fr"
        ? "fr"
        : "en";
    } catch {
      return "en";
    }
  });

  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("fri-theme") === "dark";
    } catch {
      return false;
    }
  });

  const [mobileMenu, setMobileMenu] = useState(false);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(true);
  const [notice, setNotice] = useState("");
  const [selectedMetric, setSelectedMetric] =
    useState<Metric | null>(null);

  const [mode] = useState<DashboardMode>(() => {
    const preview = new URLSearchParams(
      window.location.search
    ).get("preview");

    return preview === "full" || preview === "partial"
      ? preview
      : "empty";
  });

  const t = (en: string, fr: string) =>
    language === "en" ? en : fr;

  const isFull = mode === "full";
  const isPartial = mode === "partial";
  const isEmpty = mode === "empty";

  const stats = sampleDocuments[mode];
  const financials = sampleFinancials;

  const validation = stats.received
    ? Math.round(
        (stats.validated / stats.received) * 100
      )
    : null;

  const cashDecline = Math.abs(
    ((financials.cash - financials.previousCash) /
      financials.previousCash) *
      100
  ).toFixed(1);

  const overviewMetrics = [
    "liquidity",
    "margin",
    "leverage",
  ].map((id) => metrics.find((metric) => metric.id === id)!);

  const chartData = isFull
    ? performance
    : isPartial
      ? performance.slice(-1)
      : [];

  const chartColors = {
    revenue: dark ? "#42A09E" : "#14595A",
    expenses: "#C8A96A",
    cashFlow: dark ? "#E6EEEC" : "#0B1F21",
    grid: dark ? "#263C3E" : "#E3E6E3",
    tick: dark ? "#9CB0B0" : "#5B6863",
    tooltip: dark ? "#11272A" : "#FFFFFF",
    text: dark ? "#E6EEEC" : "#0B1F21",
  };

  useEffect(() => {
    document.documentElement.lang = language;

    try {
      localStorage.setItem("fri-language", language);
      localStorage.setItem(
        "fri-theme",
        dark ? "dark" : "light"
      );
    } catch {
      // Preferences remain available in memory.
    }
  }, [language, dark]);

const previewModule = (name: string) => {
  if (name === "Documents") {
    navigate(
      isFull
        ? "/documents?preview=full"
        : "/documents"
    );

    setMobileMenu(false);
    return;
  }

  setNotice(
    t(
      `${name} is not connected yet.`,
      `${name} n'est pas encore connecté.`
    )
  );
};

  const scrollToAttention = () => {
    document
      .getElementById("db-attention")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const money = (value: number) =>
    new Intl.NumberFormat(
      language === "fr" ? "fr-FR" : "en-GB",
      {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }
    ).format(value) + "M";

  const documents = [
    {
      name: t("Income statement", "Compte de résultat"),
      status: "validated",
    },
    ...(isFull
      ? [
          {
            name: t("Balance sheet", "Bilan"),
            status: "validated",
          },
          {
            name: t(
              "Cash flow statement",
              "Tableau des flux de trésorerie"
            ),
            status: "pending",
          },
        ]
      : []),
  ];

  
 return { cashDecline, chartColors, chartData, dark, diagnosticsOpen, documents, financials, isEmpty, isFull, isPartial, language, mobileMenu, money, navigate, notice, overviewMetrics, previewModule, renderContent, scrollToAttention, section, selectedMetric, setDark, setDiagnosticsOpen, setLanguage, setMobileMenu, setNotice, setSelectedMetric, stats, t, validation };
}
export type WorkspaceContext = ReturnType<typeof useDashboardWorkspace>;
