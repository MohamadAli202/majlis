import type { Venue } from "@/lib/types";

interface Props {
  venue: Pick<Venue, "image" | "type" | "name">;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function VenueArtwork({ venue, size = "md", className }: Props) {
  const heightCls =
    size === "sm" ? "h-28" : size === "lg" ? "h-72" : "h-44 sm:h-52";

  return (
    <div
      className={[
        "relative overflow-hidden rounded-xl border border-white/10",
        heightCls,
        className ?? "",
      ].join(" ")}
      role="img"
      aria-label={venue.name}
    >
      <Pattern image={venue.image} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-navy-300/30 via-navy-300/0 to-navy-300/80" />
      <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-navy-300/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold">
        <span className="h-1.5 w-1.5 rounded-full bg-gold" />
        {venue.type}
      </div>
    </div>
  );
}

function Pattern({ image }: { image: string }) {
  const palette = paletteFor(image);
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 400 240"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <defs>
        <linearGradient id={`bg-${image}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.from} />
          <stop offset="100%" stopColor={palette.to} />
        </linearGradient>
        <linearGradient id={`shine-${image}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#BFA37A" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#BFA37A" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#bg-${image})`} />
      <rect width="400" height="120" fill={`url(#shine-${image})`} />
      {renderMotif(image)}
    </svg>
  );
}

function paletteFor(image: string): { from: string; to: string } {
  switch (image) {
    case "murjan":
      return { from: "#1A2238", to: "#0B1120" };
    case "yasmin":
      return { from: "#2A1F3E", to: "#0B1120" };
    case "pearl":
      return { from: "#11253B", to: "#0B1120" };
    case "salam":
      return { from: "#0F2A2A", to: "#0B1120" };
    case "diwaniya":
      return { from: "#2A1A1A", to: "#0B1120" };
    case "falcon":
      return { from: "#162038", to: "#0B1120" };
    case "lab-a":
      return { from: "#152939", to: "#0B1120" };
    case "lab-b":
      return { from: "#1F2540", to: "#0B1120" };
    default:
      return { from: "#151B2D", to: "#0B1120" };
  }
}

function renderMotif(image: string) {
  switch (image) {
    case "murjan":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.5">
          <path d="M50 220 L50 120 Q50 80 100 80 L300 80 Q350 80 350 120 L350 220" />
          <path d="M100 220 L100 140" />
          <path d="M200 220 L200 100" />
          <path d="M300 220 L300 140" />
          <circle cx="200" cy="60" r="10" fill="#BFA37A" opacity="0.3" />
          <circle cx="200" cy="60" r="4" fill="#BFA37A" />
        </g>
      );
    case "yasmin":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.45">
          <path d="M40 220 L40 130 Q40 70 200 70 Q360 70 360 130 L360 220" />
          <path d="M200 70 L200 30" />
          <circle cx="200" cy="30" r="8" fill="#BFA37A" />
          <path d="M120 220 L120 160 Q120 130 160 130" />
          <path d="M280 220 L280 160 Q280 130 240 130" />
        </g>
      );
    case "pearl":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.5">
          <path d="M30 220 L70 100 L100 100 L130 220" />
          <path d="M130 220 L160 80 L240 80 L270 220" />
          <path d="M270 220 L300 100 L330 100 L370 220" />
          <path d="M40 220 L360 220" />
        </g>
      );
    case "salam":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.45">
          <rect x="60" y="80" width="280" height="20" />
          <rect x="80" y="110" width="240" height="14" />
          <rect x="100" y="135" width="200" height="14" />
          <rect x="120" y="160" width="160" height="14" />
          <rect x="140" y="185" width="120" height="14" />
        </g>
      );
    case "diwaniya":
      return (
        <g stroke="#BFA37A" strokeWidth="1.2" fill="none" opacity="0.55">
          <ellipse cx="200" cy="150" rx="140" ry="40" />
          <line x1="60" y1="150" x2="60" y2="180" />
          <line x1="120" y1="120" x2="120" y2="180" />
          <line x1="200" y1="110" x2="200" y2="190" />
          <line x1="280" y1="120" x2="280" y2="180" />
          <line x1="340" y1="150" x2="340" y2="180" />
        </g>
      );
    case "falcon":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.5">
          <rect x="40" y="60" width="120" height="160" />
          <rect x="170" y="60" width="60" height="160" />
          <rect x="240" y="60" width="120" height="160" />
          <line x1="40" y1="100" x2="360" y2="100" />
          <line x1="40" y1="180" x2="360" y2="180" />
        </g>
      );
    case "lab-a":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.5">
          <rect x="60" y="80" width="80" height="40" rx="4" />
          <rect x="160" y="80" width="80" height="40" rx="4" />
          <rect x="260" y="80" width="80" height="40" rx="4" />
          <rect x="60" y="150" width="80" height="40" rx="4" />
          <rect x="160" y="150" width="80" height="40" rx="4" />
          <rect x="260" y="150" width="80" height="40" rx="4" />
        </g>
      );
    case "lab-b":
      return (
        <g stroke="#BFA37A" strokeWidth="1" fill="none" opacity="0.5">
          <rect x="60" y="60" width="280" height="20" rx="3" />
          <rect x="60" y="100" width="280" height="20" rx="3" />
          <rect x="60" y="140" width="280" height="20" rx="3" />
          <rect x="60" y="180" width="280" height="20" rx="3" />
        </g>
      );
    default:
      return null;
  }
}
