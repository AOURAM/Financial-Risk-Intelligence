import type { ReactNode } from "react";
import { X } from "lucide-react";
import type { WorkspaceContext } from "../../features/dashboard/useDashboardWorkspace";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "../../features/dashboard/dashboard.css";

export default function AppLayout({ context, children }: { context: WorkspaceContext; children: ReactNode }) {
  const { dark, mobileMenu, notice, setMobileMenu, setNotice, t } = context;
  return (
    <div
      className={`fri-dashboard ${dark ? "db-dark" : ""} ${
        mobileMenu ? "db-mobile-open" : ""
      }`}
    >
      {mobileMenu && (
        <button
          className="db-mobile-overlay"
          aria-label={t(
            "Close navigation",
            "Fermer la navigation"
          )}
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <Sidebar context={context} />

      {/* MAIN WORKSPACE */}

      <div className="db-workspace">
        <Topbar context={context} />

        <main className="db-main">
          {notice && (
            <div className="db-notice" role="status">
              <span>{notice}</span>

              <button
                className="db-icon-button"
                onClick={() => setNotice("")}
                aria-label={t("Dismiss", "Fermer")}
              >
                <X size={17} />
              </button>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
