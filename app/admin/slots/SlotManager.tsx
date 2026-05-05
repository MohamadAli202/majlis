"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";
import { formatDateShort, parseIso } from "@/lib/dates";
import type { VenueType } from "@/lib/types";

interface DayCell {
  date: string;
  isClosed: boolean;
  isBooked: boolean;
  partialBookings: number;
}

interface VenueRow {
  venueId: string;
  name: string;
  type: VenueType;
  capacity: number;
  days: DayCell[];
}

interface Props {
  dates: string[];
  initialGrid: VenueRow[];
}

export default function SlotManager({ dates, initialGrid }: Props) {
  const [grid, setGrid] = useState(initialGrid);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { show } = useToast();

  async function toggle(venueId: string, date: string) {
    const row = grid.find((r) => r.venueId === venueId);
    const cell = row?.days.find((d) => d.date === date);
    if (!row || !cell || cell.isBooked) return;

    const wantClosed = !cell.isClosed;
    const key = `${venueId}:${date}`;
    setPending(key);
    setError(null);
    try {
      const res = await fetch("/api/slots", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          venueId,
          date,
          isAvailable: !wantClosed,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Update failed.");
      }
      setGrid((prev) =>
        prev.map((r) =>
          r.venueId === venueId
            ? {
                ...r,
                days: r.days.map((d) =>
                  d.date === date ? { ...d, isClosed: wantClosed } : d
                ),
              }
            : r
        )
      );
      show(
        wantClosed
          ? `Closed ${row.name} on ${formatDateShort(date)}`
          : `Re-opened ${row.name} on ${formatDateShort(date)}`,
        wantClosed ? "info" : "success"
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Update failed.";
      setError(msg);
      show(msg, "error");
    } finally {
      setPending(null);
    }
  }

  return (
    <section className="space-y-4">
      <Legend />

      {error && (
        <p className="rounded-md border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-100/60 shadow-soft">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-navy-200/60 text-[10px] uppercase tracking-[0.18em] text-ash-300">
              <tr>
                <th className="sticky left-0 z-10 bg-navy-200/95 px-4 py-3 text-left">
                  Venue
                </th>
                {dates.map((d) => (
                  <th
                    key={d}
                    className="px-1.5 py-2 text-center font-semibold"
                  >
                    <DateHead iso={d} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.map((row) => (
                <tr
                  key={row.venueId}
                  className="border-t border-white/5"
                >
                  <td className="sticky left-0 z-10 bg-navy-100/90 px-4 py-3">
                    <p className="text-sm font-semibold text-white">
                      {row.name}
                    </p>
                    <p className="text-[10px] uppercase tracking-wider text-ash-400">
                      {row.type} · {row.capacity}
                    </p>
                  </td>
                  {row.days.map((cell) => {
                    const key = `${row.venueId}:${cell.date}`;
                    const isPending = pending === key;
                    return (
                      <td
                        key={cell.date}
                        className="px-1 py-1.5 text-center align-middle"
                      >
                        <SlotCell
                          cell={cell}
                          pending={isPending}
                          onToggle={() => toggle(row.venueId, cell.date)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function SlotCell({
  cell,
  pending,
  onToggle,
}: {
  cell: DayCell;
  pending: boolean;
  onToggle: () => void;
}) {
  const tone = cell.isBooked
    ? "border-gold/40 bg-gold/15 text-gold cursor-not-allowed"
    : cell.isClosed
    ? "border-red-400/40 bg-red-500/10 text-red-200"
    : "border-white/10 bg-navy-200/40 text-ash-200 hover:border-emerald-400/40 hover:bg-emerald-400/10 hover:text-emerald-200";

  const label = cell.isBooked
    ? "BK"
    : cell.isClosed
    ? "✕"
    : "•";

  const title = cell.isBooked
    ? `Booked${cell.partialBookings > 1 ? ` (${cell.partialBookings} bookings)` : ""}`
    : cell.isClosed
    ? "Closed (click to re-open)"
    : "Open (click to close)";

  return (
    <button
      type="button"
      title={title}
      disabled={cell.isBooked || pending}
      onClick={onToggle}
      className={[
        "inline-grid h-9 w-9 place-items-center rounded-md border text-xs font-semibold transition",
        tone,
        pending ? "animate-pulse" : "",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

function DateHead({ iso }: { iso: string }) {
  const d = parseIso(iso);
  const weekday = d.toLocaleDateString("en-GB", { weekday: "short" });
  const day = d.getDate();
  const isWeekendDay = d.getDay() === 5 || d.getDay() === 6;
  return (
    <span className="flex flex-col items-center gap-0.5">
      <span className={isWeekendDay ? "text-gold" : "text-ash-400"}>
        {weekday}
      </span>
      <span className="text-sm font-semibold text-white">{day}</span>
    </span>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-navy-100/40 px-4 py-3 text-xs text-ash-300">
      <span className="inline-flex items-center gap-2">
        <span className="grid h-5 w-5 place-items-center rounded-md border border-white/10 bg-navy-200/60 text-ash-200">
          •
        </span>
        Open
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="grid h-5 w-5 place-items-center rounded-md border border-red-400/40 bg-red-500/10 text-red-200">
          ✕
        </span>
        Closed (admin override)
      </span>
      <span className="inline-flex items-center gap-2">
        <span className="grid h-5 w-5 place-items-center rounded-md border border-gold/40 bg-gold/15 text-[10px] font-semibold text-gold">
          BK
        </span>
        Booked (read-only)
      </span>
    </div>
  );
}
