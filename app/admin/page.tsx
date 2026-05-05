import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { listBookings } from "@/lib/store";
import {
  formatDateLong,
  formatDateRange,
  formatDateShort,
  todayIso,
  daysBetween,
} from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import { TIMESLOT_LABELS, HIGH_DEMAND_THRESHOLD } from "@/lib/pricing";
import { getVenues } from "@/lib/venues.server";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const today = todayIso();
  const [all, venues] = await Promise.all([listBookings(), getVenues()]);

  const todays = all.filter(
    (b) =>
      b.status !== "cancelled" &&
      b.dateStart <= today &&
      today <= b.dateEnd
  );

  const upcoming = all.filter(
    (b) => b.status !== "cancelled" && b.dateStart > today
  );

  const multiDay = all.filter(
    (b) =>
      b.status !== "cancelled" &&
      b.dateStart !== b.dateEnd &&
      b.dateEnd >= today
  );

  const pending = all.filter((b) => b.status === "pending");

  const revenue = all
    .filter((b) => b.status !== "cancelled")
    .reduce((s, b) => s + b.price, 0);

  const monthRevenue = all
    .filter(
      (b) =>
        b.status !== "cancelled" &&
        b.dateStart.slice(0, 7) === today.slice(0, 7)
    )
    .reduce((s, b) => s + b.price, 0);

  // Fully booked days (next 30)
  const horizon: string[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    horizon.push(d.toISOString().slice(0, 10));
  }
  const fullyBooked = horizon.filter((d) => {
    const venuesBooked = new Set(
      all
        .filter(
          (b) =>
            b.status !== "cancelled" &&
            b.dateStart <= d &&
            d <= b.dateEnd &&
            b.timeSlot === "full-day"
        )
        .map((b) => b.venueId)
    );
    return venuesBooked.size >= venues.length;
  });

  const highDemand = horizon.filter((d) => {
    const count = all.filter(
      (b) =>
        b.status !== "cancelled" && b.dateStart <= d && d <= b.dateEnd
    ).length;
    return count >= HIGH_DEMAND_THRESHOLD;
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="pill">Operations</span>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Welcome back, Mohamad.
          </h1>
          <p className="text-sm text-ash-300">
            Live view of Majlis Venues — {formatDateLong(today)}
          </p>
        </div>
        <Link href="/admin/bookings" className="btn-secondary">
          View all bookings
        </Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Today's bookings"
          value={String(todays.length)}
          accent
        />
        <Stat label="Upcoming" value={String(upcoming.length)} />
        <Stat label="Active multi-day" value={String(multiDay.length)} />
        <Stat label="Pending action" value={String(pending.length)} />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RevenueCard total={revenue} thisMonth={monthRevenue} />
        <AlertsCard
          pending={pending}
          fullyBooked={fullyBooked}
          highDemand={highDemand}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <TodayPanel todays={todays} />
        <MultiDayPanel multiDay={multiDay} />
      </section>

      <section className="panel space-y-4">
        <header className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Upcoming reservations
          </h2>
          <Link
            href="/admin/bookings"
            className="text-xs font-semibold text-gold hover:text-gold-300"
          >
            See all →
          </Link>
        </header>
        {upcoming.length === 0 ? (
          <p className="rounded-lg bg-navy-200/40 p-4 text-sm text-ash-300">
            No upcoming bookings yet.
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {upcoming.slice(0, 6).map((b) => (
              <li key={b.id}>
                <Link
                  href={`/admin/bookings/${b.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-gold/10 px-2 py-1 text-[11px] font-mono text-gold">
                      {b.reference}
                    </span>
                    <div>
                      <p className="font-medium text-white">{b.name}</p>
                      <p className="text-xs text-ash-400">
                        {b.venueName} · {formatDateRange(b.dateStart, b.dateEnd)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gold">
                      {formatKwd(b.price)}
                    </span>
                    <StatusBadge status={b.status} />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={[
        "panel",
        accent ? "border-gold/30 bg-gradient-to-br from-gold/10 to-navy-100/60" : "",
      ].join(" ")}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider text-ash-400">
        {label}
      </p>
      <p className={["mt-1 text-3xl font-semibold", accent ? "gold-text" : "text-white"].join(" ")}>
        {value}
      </p>
    </div>
  );
}

function RevenueCard({
  total,
  thisMonth,
}: {
  total: number;
  thisMonth: number;
}) {
  return (
    <div className="panel space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ash-400">
            Revenue (all-time)
          </p>
          <p className="mt-1 text-3xl font-semibold gold-text">
            {formatKwd(total)}
          </p>
        </div>
        <span className="pill">Live</span>
      </div>
      <div className="rounded-lg bg-navy-200/40 px-3 py-2 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-ash-300">This month</span>
          <span className="font-semibold text-white">
            {formatKwd(thisMonth)}
          </span>
        </div>
      </div>
    </div>
  );
}

function AlertsCard({
  pending,
  fullyBooked,
  highDemand,
}: {
  pending: Booking[];
  fullyBooked: string[];
  highDemand: string[];
}) {
  return (
    <div className="panel space-y-3">
      <div className="flex items-start justify-between">
        <h2 className="text-lg font-semibold text-white">Alerts</h2>
        <span className="text-xs text-ash-400">Next 30 days</span>
      </div>

      {pending.length > 0 && (
        <Alert
          tone="amber"
          title={`${pending.length} unconfirmed booking${pending.length === 1 ? "" : "s"}`}
          subtitle="Awaiting your decision."
          href="/admin/bookings"
        />
      )}

      {fullyBooked.length > 0 && (
        <Alert
          tone="red"
          title={`${fullyBooked.length} fully booked day${fullyBooked.length === 1 ? "" : "s"}`}
          subtitle={`First: ${formatDateLong(fullyBooked[0])}`}
        />
      )}

      {highDemand.length > 0 && (
        <Alert
          tone="gold"
          title={`${highDemand.length} high-demand day${highDemand.length === 1 ? "" : "s"}`}
          subtitle={`Next: ${formatDateLong(highDemand[0])} · +15% pricing`}
        />
      )}

      {pending.length === 0 &&
        fullyBooked.length === 0 &&
        highDemand.length === 0 && (
          <p className="rounded-lg bg-navy-200/40 px-3 py-4 text-sm text-ash-300">
            All clear — no alerts in the next 30 days.
          </p>
        )}
    </div>
  );
}

function Alert({
  tone,
  title,
  subtitle,
  href,
}: {
  tone: "amber" | "red" | "gold";
  title: string;
  subtitle: string;
  href?: string;
}) {
  const styles = {
    amber: "border-amber-400/40 bg-amber-400/10 text-amber-100",
    red: "border-red-400/40 bg-red-400/10 text-red-100",
    gold: "border-gold/40 bg-gold/10 text-gold-50",
  };
  const inner = (
    <div className={`rounded-xl border px-3 py-2 ${styles[tone]}`}>
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs opacity-80">{subtitle}</p>
    </div>
  );
  if (href) return <Link href={href}>{inner}</Link>;
  return inner;
}

function TodayPanel({ todays }: { todays: Booking[] }) {
  return (
    <div className="panel space-y-3">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Today on-site</h2>
        <span className="text-xs text-ash-400">{todays.length} event{todays.length === 1 ? "" : "s"}</span>
      </header>
      {todays.length === 0 ? (
        <p className="rounded-lg bg-navy-200/40 p-4 text-sm text-ash-300">
          No events on-site today.
        </p>
      ) : (
        <ul className="space-y-2">
          {todays.map((b) => (
            <li
              key={b.id}
              className="rounded-lg border border-white/5 bg-navy-200/40 px-3 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {b.name}
                  </p>
                  <p className="text-xs text-ash-400">
                    {b.venueName} · {TIMESLOT_LABELS[b.timeSlot]}
                  </p>
                </div>
                <Link
                  href={`/admin/bookings/${b.id}`}
                  className="text-xs font-semibold text-gold hover:text-gold-300"
                >
                  Open
                </Link>
              </div>
              <Timeline timeSlot={b.timeSlot} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Timeline({ timeSlot }: { timeSlot: Booking["timeSlot"] }) {
  const segments: { label: string; active: boolean; left: number; width: number }[] = [
    { label: "AM", active: timeSlot === "morning" || timeSlot === "full-day", left: 0, width: 33 },
    { label: "PM", active: timeSlot === "afternoon" || timeSlot === "full-day", left: 33, width: 34 },
    { label: "EVE", active: timeSlot === "evening" || timeSlot === "full-day", left: 67, width: 33 },
  ];
  return (
    <div className="mt-3 space-y-1">
      <div className="relative h-2 overflow-hidden rounded-full bg-white/5">
        {segments.map((s) => (
          <span
            key={s.label}
            className={`absolute top-0 h-full ${s.active ? "bg-gold" : ""}`}
            style={{ left: `${s.left}%`, width: `${s.width}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-ash-400">
        <span>8 AM</span>
        <span>1 PM</span>
        <span>5 PM</span>
        <span>10 PM</span>
      </div>
    </div>
  );
}

function MultiDayPanel({ multiDay }: { multiDay: Booking[] }) {
  return (
    <div className="panel space-y-3">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">
          Active multi-day events
        </h2>
        <span className="text-xs text-ash-400">{multiDay.length}</span>
      </header>
      {multiDay.length === 0 ? (
        <p className="rounded-lg bg-navy-200/40 p-4 text-sm text-ash-300">
          No multi-day events in flight.
        </p>
      ) : (
        <ul className="space-y-3">
          {multiDay.map((b) => {
            const days = daysBetween(b.dateStart, b.dateEnd);
            return (
              <li
                key={b.id}
                className="rounded-lg border border-white/5 bg-navy-200/40 px-3 py-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {b.name}
                    </p>
                    <p className="text-xs text-ash-400">
                      {b.venueName} · {days.length} days
                    </p>
                  </div>
                  <Link
                    href={`/admin/bookings/${b.id}`}
                    className="text-xs font-semibold text-gold hover:text-gold-300"
                  >
                    Open
                  </Link>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {days.map((d) => (
                    <span
                      key={d}
                      className="rounded-md bg-gold/10 px-2 py-1 text-[10px] font-medium text-gold"
                    >
                      {formatDateShort(d)}
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
