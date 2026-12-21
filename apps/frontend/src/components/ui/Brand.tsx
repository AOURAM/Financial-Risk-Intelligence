import { RadarLogo } from "../layout/Brand";
import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link
      to="/"
      className="fri-brand-identity"
      aria-label="Financial Risk Intelligence home"
    >
      <RadarLogo className="fri-geometric-logo" />

      <span className="fri-brand-text">
        <strong className="fri-brand-wordmark">FRI</strong>

        <span className="fri-brand-title">
          Financial Risk Intelligence
        </span>
      </span>
    </Link>
  );
}