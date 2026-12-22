// Shared navigation for the contract workspace and the application sidebar.
export const contractViews = [
  ["assessment", "Financial assessment", "Évaluation financière"],
  ["timeline", "Payment timeline", "Calendrier de trésorerie"],
  ["diagnostics", "Diagnostics impact", "Impact diagnostics"],
  ["negotiation", "Negotiation simulator", "Simulateur de négociation"],
  ["comparison", "Scenario comparison", "Comparaison scénarios"]
] as const;
export type DetailView = typeof contractViews[number][0];
export type View = "list" | "form" | "import" | DetailView;
export function isDetailView(value: string | null): value is DetailView {
  return contractViews.some(([id]) => id === value);
}
export function readContractView(value: string | null): View {
  return isDetailView(value) || value === "form" || value === "import" ? value : "list";
}
export function contractViewQuery(params: URLSearchParams, next: View, contractId?: string | null) {
  const query = new URLSearchParams(params);
  if (next === "list") query.delete("contractView");
  else query.set("contractView", next);
  if (contractId === null) query.delete("contractId");
  else if (contractId !== undefined) query.set("contractId", contractId);
  return query;
}
