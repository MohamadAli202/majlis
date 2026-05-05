"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { formatDateRange } from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import type { Booking, BookingStatus } from "@/lib/types";

type StatusFilter = "all" | BookingStatus;

const STATUSES: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "confirmed", label: "Confirmed" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function BookingsTable({
  initialBookings,
}: {
  initialBookings: Booking[];
}) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [date, setDate] = useState("");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialBookings.filter((b) => {
      if (status !== "all" && b.status !== status) return false;
      if (date && !(b.dateStart <= date && date <= b.dateEnd)) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.reference.toLowerCase().includes(q) ||
        b.venueName.toLowerCase().includes(q)
      );
    });
  }, [initialBookings, status, date, query]);

  return (
    <section className="space-y-4">
      <div className="panel flex flex-wrap items-end gap-4">
        <div>
          <label className="label" htmlFor="filter-date">
            Date
          </label>
          <input
            id="filter-date"
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="flex-1 min-w-[200px]">
          <label className="label" htmlFor="filter-search">
            Search
          </label>
          <input
            id="filter-search"
            type="search"
            placeholder="Name, phone, reference, venue"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input"
          />
        </div>

        <div>
          <span className="label">Status</span>
          <div className="flex flex-wrap gap-1.5">
            {STATUSES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatus(s.id)}
                className={[
                  "rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition",
                  status === s.id
                    ? "border-gold bg-gold/15 text-gold"
                    : "border-white/10 text-ash-300 hover:border-gold/40 hover:text-white",
                ].join(" ")}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {(date || query || status !== "all") && (
          <button
            type="button"
            onClick={() => {
              setDate("");
              setQuery("");
              setStatus("all");
            }}
            className="text-xs font-semibold text-gold hover:text-gold-300"
          >
            Clear filters
          </button>
        )}
      </div>

      <p className="text-xs text-ash-400">
        Showing <strong className="text-white">{filtered.length}</strong> of{" "}
        {initialBookings.length} bookings
      </p>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-100/60 shadow-soft">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-navy-200/60 text-left text-[10px] uppercase tracking-[0.18em] text-ash-300">
              <tr>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Venue</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">View</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-ash-400"
                  >
                    No bookings match your filters.
                  </td>
                </tr>
              )}
              {filtered.map((b) => (
                <tr
                  key={b.id}
                  className="border-t border-white/5 align-top transition hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-3 font-mono text-[11px] text-gold">
                    {b.reference}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{b.name}</div>
                    <div className="text-[11px] text-ash-400">{b.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-ash-200">
                    <div>{b.venueName}</div>
                    <div className="text-[11px] uppercase tracking-wider text-ash-400">
                      {b.venueType}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ash-200">
                    {formatDateRange(b.dateStart, b.dateEnd)}
                  </td>
                  <td className="px-4 py-3 font-medium text-gold">
                    {formatKwd(b.price)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="text-xs font-semibold text-gold hover:text-gold-300"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
