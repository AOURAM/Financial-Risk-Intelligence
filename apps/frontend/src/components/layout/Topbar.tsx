import { Upload, Bell, Sun, Moon, Menu } from "lucide-react";
import { sampleCompany } from "../../features/dashboard/dashboardData";
import type { Language } from "../../features/dashboard/dashboardData";
import type { WorkspaceContext } from "../../features/dashboard/useDashboardWorkspace";

export default function Topbar({ context }: { context: WorkspaceContext }) {
  const { dark, section, isEmpty, isFull, language, navigate, scrollToAttention, setDark, setLanguage, setMobileMenu, t } = context;
  const utility = section === "profile" || section === "settings" || section === "help-support";
  return (<header className="db-header">
          <div className="db-header-left">

            <button
              className="db-icon-button db-mobile-menu"
              aria-label={t("Open menu", "Ouvrir le menu")}
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={21} />
            </button>

            <div className="db-company-heading">
              <strong>
                {section === "settings" ? t("Settings", "Paramètres") : section === "help-support" ? t("Help & Support", "Aide et assistance") : section === "profile" ? t("My profile", "Mon profil") : isEmpty
                  ? t("Your company", "Votre entreprise")
                  : sampleCompany.name}
              </strong>

              <span>
                {utility ? t("Workspace resources", "Ressources de l’espace") : isEmpty
                  ? t(
                      "No reporting period",
                      "Aucune période comptable"
                    )
                  : `FY ${sampleCompany.period} · MAD · ${t(
                      "Individual",
                      "Individuel"
                    )}`}
              </span>
            </div>
          </div>

          <div className="db-header-actions">
{!utility && <><button
  className="db-primary-button db-upload-button"
  onClick={() =>
    navigate(
      isFull
        ? "/documents?preview=full&upload=1"
        : "/documents?upload=1"
    )
  }
>
  <Upload size={16} />

  <span>
    {t("Upload documents", "Importer des documents")}
  </span>
</button>

            <button
              className="db-icon-button"
              onClick={scrollToAttention}
              aria-label={t("Notifications", "Notifications")}
            >
              <Bell size={18} />
              {isFull && <span className="db-notification-dot" />}
            </button></>}

            <button
              className="db-icon-button"
              onClick={() => setDark(!dark)}
              aria-label={t("Change theme", "Changer le thème")}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="db-language">
              {(["en", "fr"] as Language[]).map((lang) => (
                <button
                  key={lang}
                  className={
                    language === lang ? "db-lang-active" : ""
                  }
                  onClick={() => setLanguage(lang)}
                  aria-pressed={language === lang}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>);
}
