import Link from "next/link";
import {
  ArrowUpRight,
  Heart,
  Mic,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import CinematicVideo from "@/components/CinematicVideo";

export const dynamic = "force-dynamic";

const VENUE_FUNCTIONS: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}[] = [
  { Icon: Heart, label: "Wedding Halls" },
  { Icon: Mic, label: "Conference Centres" },
  { Icon: Briefcase, label: "Boardrooms" },
  { Icon: GraduationCap, label: "Training Studios" },
];

export default function OverviewPage() {
  return (
    <section className="relative isolate min-h-screen w-full overflow-hidden">
      {/* ──────────────────────────────────────────────────────────────
          1. Cinematic background video (luxury venue ambience)
             with click-to-unmute affordance.
         ────────────────────────────────────────────────────────────── */}
      <CinematicVideo
        sources={[
          // Candle-lit wedding reception
          "https://videos.pexels.com/video-files/7715718/7715718-uhd_2560_1440_30fps.mp4",
          // Banquet / event setup fallback
          "https://videos.pexels.com/video-files/4778022/4778022-hd_1920_1080_30fps.mp4",
          // Final fallback
          "https://videos.pexels.com/video-files/3045163/3045163-hd_1920_1080_25fps.mp4",
        ]}
        poster="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1920&q=80"
      />

      {/* ──────────────────────────────────────────────────────────────
          2. Heavy dark overlay for text readability.
         ────────────────────────────────────────────────────────────── */}
      <div className="absolute inset-0 z-[-1] bg-black/70" aria-hidden />

      {/* ──────────────────────────────────────────────────────────────
          3. Centered hero content (foreground).
         ────────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 sm:px-10">
        <div className="flex max-w-3xl flex-col items-center text-center">
          {/* LIVE badge — dark glassmorphism, gold border + text, green dot */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#E5C185]/40 bg-black/50 px-4 py-1.5 backdrop-blur-md">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#E5C185]">
              Live • Kuwait&apos;s most-trusted venue platform
            </span>
          </div>

          {/* Main heading */}
          <h1 className="mt-8 text-balance text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
            Where Kuwait&apos;s most important moments take place.
          </h1>

          {/* Subtext */}
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-300 sm:text-lg">
            From eight-hundred-guest weddings to confidential boardrooms —
            every venue, every supplier, every detail under one elegant roof.
          </p>

          {/* Venue-function chips — explicitly call out what the app handles */}
          <ul className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {VENUE_FUNCTIONS.map(({ Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md"
              >
                <Icon className="h-3.5 w-3.5 text-[#E5C185]" />
                {label}
              </li>
            ))}
          </ul>

          {/* Buttons */}
          <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <Link
              href="/booking"
              className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5C185] px-6 py-3.5 text-sm font-semibold text-black shadow-[0_10px_40px_-12px_rgba(229,193,133,0.7)] transition-all duration-300 hover:bg-[#F0D6A1] hover:shadow-[0_18px_50px_-10px_rgba(229,193,133,0.85)] focus:outline-none focus:ring-2 focus:ring-[#E5C185]/60 focus:ring-offset-2 focus:ring-offset-black"
            >
              Book Your Venue
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              Explore venues
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
