import Link from "next/link";
import { VENUES, getVenue, venuesByType } from "@/lib/venues";
import { formatKwd } from "@/lib/format";
import { ArrowUpRight, Star, Users, Calendar, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

const VENUE_IMAGES: Record<string, string> = {
  "al-murjan-grand":
    "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=80",
  "al-yasmin-pavilion":
    "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1200&q=80",
  "pearl-conference-centre":
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80",
  "al-salam-auditorium":
    "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
  "diwaniya-boardroom":
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80",
  "falcon-suite":
    "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80",
  "knowledge-lab-a":
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
  "knowledge-lab-b":
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
};

const FEATURED_ID = "al-murjan-grand";

export default function ExplorePage() {
  const featured = getVenue(FEATURED_ID)!;
  const otherVenues = VENUES.filter((v) => v.id !== FEATURED_ID);
  const groups = venuesByType();

  return (
    <div className="bg-slate-950">
      <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-10 sm:py-12">
        {/* Header */}
        <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/40 bg-[#E5C185]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C185]">
              <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
              Explore
            </span>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {VENUES.length} curated venues across Kuwait.
            </h1>
            <p className="max-w-2xl text-sm text-slate-400">
              From flagship ballrooms to private boardrooms — every space comes
              with a dedicated event manager and concierge support.
            </p>
          </div>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 rounded-lg bg-[#E5C185] px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[#F0D6A1]"
          >
            Start booking
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </header>

        {/* Featured glass card */}
        <FeaturedCard venueId={featured.id} />

        {/* Masonry-ish grid */}
        <section className="mt-12 space-y-12">
          {groups.map((g) => (
            <div key={g.type} className="space-y-5">
              <div className="flex items-end justify-between border-b border-white/5 pb-3">
                <div>
                  <h2 className="text-xl font-semibold text-white">{g.label}</h2>
                  <p className="text-xs text-slate-400">{g.tagline}</p>
                </div>
                <span className="text-xs text-slate-500">
                  {g.venues.length} venue{g.venues.length === 1 ? "" : "s"}
                </span>
              </div>
              <MasonryGrid venues={g.venues} />
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

function FeaturedCard({ venueId }: { venueId: string }) {
  const venue = getVenue(venueId)!;
  const image = VENUE_IMAGES[venue.id];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_60px_-30px_rgba(229,193,133,0.4)]">
      {/* Background image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={venue.name}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-950/70 to-slate-950/30" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/40 to-transparent" />

      <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/50 bg-[#E5C185]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E5C185]">
              <Star className="h-3 w-3 fill-[#E5C185]" />
              Featured this season
            </span>
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {venue.name}
            </h2>
            <p className="max-w-xl text-sm text-slate-300 sm:text-base">
              {venue.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {venue.highlights.map((h) => (
              <span
                key={h}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 backdrop-blur"
              >
                {h}
              </span>
            ))}
          </div>
        </div>

        {/* Glassmorphism panel */}
        <div className="self-end rounded-2xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-2xl">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-300">
              From
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-white">
              <Star className="h-3 w-3 fill-[#E5C185] text-[#E5C185]" /> 4.9
            </span>
          </div>
          <p className="mt-2 text-3xl font-semibold text-white sm:text-4xl">
            {formatKwd(venue.basePrice)}
            <span className="ml-1 text-sm font-medium text-slate-400">/ day</span>
          </p>

          <Link
            href={`/booking?venue=${venue.id}`}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5C185] px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-[#F0D6A1]"
          >
            Reserve
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
            <GlassStat Icon={Users} label="Capacity" value="800" />
            <GlassStat Icon={Calendar} label="Multi-day" value="Yes" />
            <GlassStat Icon={Star} label="Rating" value="4.9 / 5" />
          </div>
        </div>
      </div>
    </section>
  );
}

function GlassStat({
  Icon,
  label,
  value,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="text-center">
      <Icon className="mx-auto mb-1 h-3.5 w-3.5 text-[#E5C185]" />
      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function MasonryGrid({ venues }: { venues: typeof VENUES }) {
  return (
    <div className="grid auto-rows-[200px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {venues.map((v, i) => {
        // Stagger row spans for a masonry feel
        const rowSpan =
          i % 5 === 0
            ? "row-span-2 sm:row-span-2"
            : i % 4 === 0
            ? "row-span-2 sm:row-span-1"
            : "row-span-1";
        const image = VENUE_IMAGES[v.id];
        return (
          <Link
            key={v.id}
            href={`/booking?venue=${v.id}`}
            className={`group relative overflow-hidden rounded-2xl border border-white/10 ${rowSpan}`}
          >
            {image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={v.name}
                className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                loading="lazy"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

            <div className="relative flex h-full flex-col justify-between p-4">
              <div className="flex items-start justify-between">
                <span className="rounded-full border border-white/15 bg-slate-950/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-200 backdrop-blur">
                  {v.type}
                </span>
                <span className="rounded-full border border-[#E5C185]/40 bg-slate-950/60 px-2 py-1 text-[10px] font-semibold text-[#E5C185] backdrop-blur">
                  {formatKwd(v.basePrice)}
                </span>
              </div>

              <div className="space-y-1">
                <p className="text-base font-semibold text-white">{v.name}</p>
                <p className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <MapPin className="h-3 w-3" />
                  Kuwait City
                  <span className="mx-1 text-slate-500">·</span>
                  <Users className="h-3 w-3" />
                  {v.capacity}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
