

import CompanyForm from "../CompanyForm";

import "../companies.css";
import type { WorkspaceContext } from "../useCompanyWorkspace";

export default function CompanyEditor({ context }: { context: WorkspaceContext }) {
  const { language, save, screen, selected, selectedId, setScreen, showPortfolio } = context;
  return (<> {(screen === "add" || screen === "edit") && (
        <CompanyForm
          key={`${screen}-${selectedId ?? "new"}`}
          language={language}
          initial={screen === "edit" ? selected : undefined}
          onSave={save}
          onCancel={() => {
            if (screen === "edit") {
              setScreen("profile");
            } else {
              showPortfolio();
            }
          }}
        />
      )} </>);
}
