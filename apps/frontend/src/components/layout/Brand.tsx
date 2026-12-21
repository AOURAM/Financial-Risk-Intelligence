export function RadarLogo({ className }: { className?: string }) {
  return (
<svg
            viewBox="0 0 64 64"
            className={className}
            aria-hidden="true"
          >
            <circle
              cx="32"
              cy="32"
              r="30"
              fill="#123C3D"
              stroke="#C8A96A"
              strokeWidth="1"
            />

            <circle
              cx="32"
              cy="32"
              r="21"
              fill="none"
              stroke="#C8A96A"
              strokeWidth=".8"
            />

            <circle
              cx="32"
              cy="32"
              r="12"
              fill="none"
              stroke="#C8A96A"
              strokeWidth=".8"
            />

            <path
              d="M32 32 L32 2 A30 30 0 0 1 58 17 Z"
              fill="#C8A96A"
            />

            <circle
              cx="32"
              cy="32"
              r="2"
              fill="#F5F3EE"
            />
          </svg>
  );
}
