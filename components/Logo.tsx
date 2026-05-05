import Link from "next/link";

export default function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dim = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-10 w-10";
  const text = size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  return (
    <Link href="/" className="group flex items-center gap-3">
      <span
        aria-hidden
        className={`grid ${dim} place-items-center rounded-xl border border-gold/40 bg-gold/10 transition group-hover:bg-gold/20`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          stroke="#BFA37A"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M4 26V14l4-3 4 3v12" />
          <path d="M20 26V10l4-3 4 3v16" />
          <path d="M2 28h28" />
          <path d="M11 26v-6h2v6" />
          <path d="M23 26v-7h2v7" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className={`font-semibold tracking-tight text-white ${text}`}>
          Majlis
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold/80">
          Venues · Kuwait
        </span>
      </span>
    </Link>
  );
}
