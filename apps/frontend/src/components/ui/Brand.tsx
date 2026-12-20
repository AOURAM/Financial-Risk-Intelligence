import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link
      to="/"
      className="fri-brand-identity"
      aria-label="Financial Risk Intelligence home"
    >
      <svg
        className="fri-geometric-logo"
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <g fill="currentColor">
          <polygon points="28,1 24,23 2,28" />
          <polygon points="32,0 69,0 28,26" />
          <polygon points="71,3 47,20 76,38" />
          <polygon points="75,3 99,28 79,36" />
          <polygon points="0,32 13,50 0,68" />
          <polygon points="3,30 25,27 15,47" />
          <polygon points="3,71 24,75 28,98" />
          <polygon points="15,53 25,72 3,69" />
          <polygon points="27,76 50,88 31,99" />
          <polygon points="33,100 50,92 68,100" />
          <polygon points="47,82 73,64 69,97" />
          <polygon points="76,64 99,72 72,98" />
          <polygon points="48,47 59,24 76,39" />
          <polygon points="48,53 59,77 73,61" />
        </g>

        <polygon
          points="46,50 100,31 100,69"
          fill="#0E6F73"
        />
      </svg>

      <span className="fri-brand-text">
        <strong className="fri-brand-wordmark">FRI</strong>

        <span className="fri-brand-title">
          Financial Risk Intelligence
        </span>
      </span>
    </Link>
  );
}