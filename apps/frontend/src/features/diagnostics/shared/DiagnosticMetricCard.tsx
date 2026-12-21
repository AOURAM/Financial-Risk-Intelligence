import { ChevronDown, Info } from "lucide-react";

type Props = {
  label: string;
  value: string;
  action: string;
  accent: "teal" | "gold" | "plum";
  selected: boolean;
  onSelect: () => void;
};

export default function DiagnosticMetricCard({
  label, value, action, accent, selected, onSelect,
}: Props) {
  return (
    <button
      type="button"
      className={`fh-card dr-metric dr-accent-${accent}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="dr-metric-title">
        <i aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown className={selected ? "dr-rotated" : ""} size={16} />
      </span>
      <strong className="dr-metric-value">{value}</strong>
      <span className="dr-metric-footer">
        {action}
        <Info size={15} aria-hidden="true" />
      </span>
    </button>
  );
}
