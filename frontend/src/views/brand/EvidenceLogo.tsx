interface EvidenceLogoMarkProps {
  className?: string;
}

/**
 * Isometric 3D die + magnifying glass with keyhole silhouette (Style G brand mark).
 */
export function EvidenceLogoMark({
  className = "h-10 w-10",
}: EvidenceLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Top face (cream) */}
      <polygon
        points="29,7 51,18 29,29 7,18"
        fill="#f5ebd6"
        stroke="#14100d"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Left face (golden ochre) */}
      <polygon
        points="7,18 29,29 29,53 7,42"
        fill="#e0a538"
        stroke="#14100d"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Right face (antique amber) */}
      <polygon
        points="29,29 51,18 51,42 29,53"
        fill="#b87c24"
        stroke="#14100d"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Top pip (1) */}
      <ellipse cx="29" cy="18" rx="3.4" ry="2.1" fill="#14100d" />

      {/* Left face pips (2) */}
      <circle cx="13.5" cy="28" r="2.5" fill="#14100d" />
      <circle cx="22.5" cy="42.5" r="2.5" fill="#14100d" />

      {/* Magnifying glass handle */}
      <line
        x1="49.5"
        y1="47.5"
        x2="58.5"
        y2="56.5"
        stroke="#14100d"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <line
        x1="49.5"
        y1="47.5"
        x2="58.5"
        y2="56.5"
        stroke="#f5ebd6"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Magnifying glass lens */}
      <circle cx="42" cy="40" r="12.5" fill="#14100d" />
      <circle cx="42" cy="40" r="10.4" fill="#f5ebd6" />
      <circle cx="42" cy="40" r="8.2" fill="#14100d" />
      <circle cx="42" cy="40" r="6.9" fill="#e0a538" />

      {/* Keyhole / detective pawn inside lens */}
      <circle cx="42" cy="37.6" r="2.3" fill="#14100d" />
      <path d="M40.3 39.2 H43.7 L44.8 45.2 H39.2 Z" fill="#14100d" />
    </svg>
  );
}
