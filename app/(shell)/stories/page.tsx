import Link from "next/link";
import { BookOpen, ArrowUpRight, Sparkles, Camera } from "lucide-react";

export const dynamic = "force-dynamic";

export default function StoriesPage() {
  return (
    <div className="bg-slate-950">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-16">
        <header className="mb-10 space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/40 bg-[#E5C185]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C185]">
            <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
            Stories
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Stories from Kuwait&apos;s most memorable events.
          </h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Behind the scenes at three-day weddings, product launches, and
            government summits hosted across the Majlis network.
          </p>
        </header>

        <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950 p-8 sm:p-14">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-[#E5C185]/30 bg-[#E5C185]/10 text-[#E5C185]">
              <BookOpen className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-white">
              Stories arrive next month
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              We&apos;re partnering with Kuwait&apos;s leading wedding and event
              photographers. The first six features go live in time for the
              winter season.
            </p>
            <Link
              href="/explore"
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Browse venues meanwhile
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <Card
            Icon={Camera}
            title="Cinematic recaps"
            body="A 60-second highlight reel of every flagship event, edited within 14 days."
          />
          <Card
            Icon={Sparkles}
            title="Vendor spotlights"
            body="Meet the florists, calligraphers, and stage designers behind the scenes."
          />
          <Card
            Icon={BookOpen}
            title="Family chronicles"
            body="Multi-day weddings told from the perspective of the families that hosted them."
          />
        </section>
      </div>
    </div>
  );
}

function Card({
  Icon,
  title,
  body,
}: {
  Icon: React.ComponentType<{ className?: string }>;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#E5C185]/15 text-[#E5C185]">
        <Icon className="h-4 w-4" />
      </span>
      <p className="mt-3 text-sm font-semibold text-white">{title}</p>
      <p className="mt-1 text-xs text-slate-400">{body}</p>
    </div>
  );
}
