import Link from "next/link";
import {
  CalendarCheck,
  ArrowUpRight,
  Clock,
  Sparkles,
  MapPin,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { bookingsForUser } from "@/lib/store";
import { formatDateRange, todayIso } from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import { TIMESLOT_LABELS } from "@/lib/pricing";
import StatusBadge from "@/components/StatusBadge";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function MyBookingsPage() {
  const user = await getSessionUser();
  const bookings = user ? await bookingsForUser(user.id) : [];

  if (bookings.length === 0) {
    return <EmptyState firstName={user?.name.split(" ")[0]} />;
  }

  const today = todayIso();
  const upcoming = bookings.filter(
    (b) => b.status !== "cancelled" && b.dateEnd >= today
  );
  const past = bookings.filter(
    (b) =>
      b.status === "completed" ||
      (b.status !== "cancelled" && b.dateEnd < today)
  );
  const cancelled = bookings.filter((b) => b.status === "cancelled");

  return (
    <div className="bg-slate-950">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-10 sm:py-16">
        <PageHeader
          tag={`${bookings.length} reservation${bookings.length === 1 ? "" : "s"}`}
          title={
            user
              ? `Welcome back, ${user.name.split(" ")[0]}.`
              : "Your reservations"
          }
          subtitle="Here are all your reservations across the Majlis network. Tap any card to open the full confirmation."
        />

        {upcoming.length > 0 && (
          <Section title="Upcoming" count={upcoming.length}>
            <div className="grid gap-3 sm:grid-cols-2">
              {upcoming.map((b) => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          </Section>
        )}

        {past.length > 0 && (
          <Section title="Past" count={past.length}>
            <div className="grid gap-3 sm:grid-cols-2">
              {past.map((b) => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          </Section>
        )}

        {cancelled.length > 0 && (
          <Section title="Cancelled" count={cancelled.length}>
            <div className="grid gap-3 sm:grid-cols-2">
              {cancelled.map((b) => (
                <BookingCard key={b.id} booking={b} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </div>
  );
}

function PageHeader({
  tag,
  title,
  subtitle,
}: {
  tag: string;
  title: string;
  subtitle: string;
}) {
  return (
    <header className="mb-10 space-y-3">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/40 bg-[#E5C185]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C185]">
        <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
        {tag}
      </span>
      <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-2xl text-sm text-slate-400">{subtitle}</p>
    </header>
  );
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10 space-y-4">
      <div className="flex items-end justify-between border-b border-white/5 pb-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-300">
          {title}
        </h2>
        <span className="text-xs text-slate-500">{count}</span>
      </div>
      {children}
    </section>
  );
}

function BookingCard({ booking }: { booking: Booking }) {
  const days = daysBetweenInclusive(booking.dateStart, booking.dateEnd);
  return (
    <Link
      href={`/confirmation/${booking.id}`}
      className="group flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition hover:border-[#E5C185]/40 hover:bg-white/[0.04]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E5C185]">
            {booking.reference}
          </p>
          <p className="truncate text-base font-semibold text-white">
            {booking.venueName}
          </p>
          <p className="text-xs text-slate-400">
            {formatDateRange(booking.dateStart, booking.dateEnd)}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-xl bg-white/[0.03] p-3 text-[11px]">
        <Stat
          icon={<Clock className="h-3 w-3" />}
          label="Time"
          value={
            booking.timeSlot === "full-day"
              ? "Full day"
              : TIMESLOT_LABELS[booking.timeSlot].split(" ")[0]
          }
        />
        <Stat
          icon={<CalendarCheck className="h-3 w-3" />}
          label="Days"
          value={String(days)}
        />
        <Stat
          icon={<Users className="h-3 w-3" />}
          label="Guests"
          value={booking.guests ? String(booking.guests) : "—"}
        />
      </div>

      <div className="flex items-center justify-between border-t border-white/5 pt-3 text-sm">
        <span className="font-semibold text-[#E5C185]">
          {formatKwd(booking.price)}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 transition group-hover:text-[#E5C185]">
          View details
          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="space-y-1">
      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {icon}
        {label}
      </span>
      <p className="truncate font-medium text-white">{value}</p>
    </div>
  );
}

function EmptyState({ firstName }: { firstName?: string }) {
  return (
    <div className="bg-slate-950">
      <div className="mx-auto w-full max-w-3xl px-5 py-16 sm:px-10 sm:py-24">
        <header className="mb-10 space-y-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C185]/40 bg-[#E5C185]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5C185]">
            <span className="h-1 w-1 rounded-full bg-[#E5C185]" />
            My Bookings
          </span>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {firstName
              ? `Hi ${firstName} — no bookings yet.`
              : "No bookings yet."}
          </h1>
          <p className="mx-auto max-w-md text-sm text-slate-400">
            Once you reserve a venue, you&apos;ll see a live timeline here with
            your event manager&apos;s direct line and one-tap rescheduling.
          </p>
        </header>

        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 to-slate-950 p-8 sm:p-14">
          <div className="mx-auto flex max-w-md flex-col items-center text-center">
            <div className="grid h-16 w-16 place-items-center rounded-2xl border border-[#E5C185]/30 bg-[#E5C185]/10 text-[#E5C185]">
              <CalendarCheck className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-white">
              Plan your first event
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Browse our wedding halls, conference centres, boardrooms, and
              training studios — every booking lands here automatically.
            </p>
            <Link
              href="/booking"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#E5C185] px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[#F0D6A1]"
            >
              Book your first venue
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <FeatureCard
            Icon={Sparkles}
            title="Concierge memory"
            body="Hala will remember your preferences across every event you host."
          />
          <FeatureCard
            Icon={Clock}
            title="Live countdowns"
            body="Hour-by-hour run-of-show with reminder pings on the day."
          />
          <FeatureCard
            Icon={MapPin}
            title="Instant directions"
            body="One-tap directions for you and your guests on every booking."
          />
        </section>
      </div>
    </div>
  );
}

function FeatureCard({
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

function daysBetweenInclusive(startIso: string, endIso: string): number {
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  return Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
}
