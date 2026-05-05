"use client";

import { useMemo, useState } from "react";
import { formatIso, isWeekend, parseIso, todayIso } from "@/lib/dates";

interface Props {
  startDate: string | null;
  endDate: string | null;
  bookedDates: Set<string>;
  highDemandDates: Set<string>;
  onChange: (start: string | null, end: string | null) => void;
  /** "single" — one click sets both start & end to that date.
   *  "range"  — first click sets start, second click sets end. */
  mode?: "single" | "range";
}

export default function Calendar({
  startDate,
  endDate,
  bookedDates,
  highDemandDates,
  onChange,
  mode = "range",
}: Props) {
  const today = useMemo(() => todayIso(), []);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const anchor = startDate ? parseIso(startDate) : new Date();
    return new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  });
  const [hover, setHover] = useState<string | null>(null);

  const months = [viewMonth, addMonths(viewMonth, 1)];

  function handleClick(iso: string) {
    if (iso < today) return;
    if (bookedDates.has(iso)) return;

    // Single-day mode: every click selects exactly that day.
    if (mode === "single") {
      onChange(iso, iso);
      return;
    }

    // Range mode: first click = start, second = end (current behaviour).
    if (!startDate || (startDate && endDate)) {
      onChange(iso, null);
      return;
    }
    if (iso < startDate) {
      onChange(iso, null);
      return;
    }
    onChange(startDate, iso);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setViewMonth(addMonths(viewMonth, -1))}
          className="btn-ghost !px-2"
          aria-label="Previous month"
        >
          <Chevron direction="left" />
        </button>
        <p className="text-sm font-medium text-ash-200">
          {monthLabel(months[0])} – {monthLabel(months[1])}
        </p>
        <button
          type="button"
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
          className="btn-ghost !px-2"
          aria-label="Next month"
        >
          <Chevron direction="right" />
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {months.map((m, idx) => (
          <Month
            key={idx}
            anchor={m}
            today={today}
            startDate={startDate}
            endDate={endDate}
            hover={hover}
            bookedDates={bookedDates}
            highDemandDates={highDemandDates}
            onHover={setHover}
            onClick={handleClick}
          />
        ))}
      </div>

      <Legend />
    </div>
  );
}

function Month({
  anchor,
  today,
  startDate,
  endDate,
  hover,
  bookedDates,
  highDemandDates,
  onHover,
  onClick,
}: {
  anchor: Date;
  today: string;
  startDate: string | null;
  endDate: string | null;
  hover: string | null;
  bookedDates: Set<string>;
  highDemandDates: Set<string>;
  onHover: (iso: string | null) => void;
  onClick: (iso: string) => void;
}) {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const firstDay = new Date(year, month, 1);
  const offset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(formatIso(new Date(year, month, d)));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const previewEnd =
    startDate && !endDate && hover && hover >= startDate ? hover : null;

  return (
    <div className="rounded-xl border border-white/10 bg-navy-200/40 p-4">
      <p className="mb-3 text-center text-sm font-semibold text-white">
        {anchor.toLocaleDateString("en-GB", {
          month: "long",
          year: "numeric",
        })}
      </p>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ash-400">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((iso, i) => {
          if (!iso) return <span key={i} className="aspect-square" />;
          const isPast = iso < today;
          const isBooked = bookedDates.has(iso);
          const isStart = iso === startDate;
          const isEnd = iso === endDate;
          const inRange =
            startDate && endDate && iso > startDate && iso < endDate;
          const inPreview =
            previewEnd && iso > startDate! && iso <= previewEnd;
          const isHighDemand = highDemandDates.has(iso);
          const weekend = isWeekend(iso);
          const disabled = isPast || isBooked;
          const isSelected = isStart || isEnd;
          const isAvailable = !disabled && !isSelected && !inRange && !inPreview;

          // Per-state styling — booked vs available vs past must look very
          // different so the user can see availability at a glance.
          const tone = isPast
            ? "text-ash-400/30 cursor-not-allowed"
            : isBooked
            ? "bg-red-500/15 text-red-300/70 ring-1 ring-inset ring-red-500/30 cursor-not-allowed line-through"
            : isSelected
            ? "bg-gold text-navy-300 font-semibold shadow-gold ring-1 ring-inset ring-gold"
            : inRange
            ? "bg-gold/30 text-white ring-1 ring-inset ring-gold/40"
            : inPreview
            ? "bg-gold/15 text-white ring-1 ring-inset ring-gold/30"
            : "bg-emerald-500/[0.06] text-white ring-1 ring-inset ring-emerald-500/15 hover:bg-emerald-500/20 hover:ring-emerald-400/50 hover:text-white cursor-pointer";

          const title = isPast
            ? "Past"
            : isBooked
            ? "Booked — unavailable"
            : isSelected
            ? "Selected"
            : inRange
            ? "In selected range"
            : "Available — click to select";

          return (
            <button
              key={i}
              type="button"
              onClick={() => onClick(iso)}
              onMouseEnter={() => onHover(iso)}
              onMouseLeave={() => onHover(null)}
              disabled={disabled}
              title={title}
              aria-label={`${iso} — ${title}`}
              className={[
                "relative aspect-square rounded-md text-xs transition",
                tone,
              ].join(" ")}
            >
              <span className="relative z-[1]">{parseIso(iso).getDate()}</span>

              {/* Diagonal "blocked" stripes for booked dates */}
              {isBooked && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-md opacity-40"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(135deg, rgba(248,113,113,0.25) 0 4px, transparent 4px 8px)",
                  }}
                />
              )}

              {/* Tiny ✕ at top-left for booked, green dot for available — instant visual cue */}
              {isBooked && (
                <span
                  aria-hidden
                  className="absolute left-1 top-0.5 text-[8px] font-bold leading-none text-red-400/80"
                >
                  ✕
                </span>
              )}
              {isAvailable && (
                <span
                  aria-hidden
                  className="absolute bottom-1 left-1/2 block h-1 w-1 -translate-x-1/2 rounded-full bg-emerald-400/80"
                />
              )}

              {/* Weekend / high-demand markers (top-right corner) */}
              <span className="absolute right-0.5 top-0.5 flex gap-0.5">
                {weekend && !disabled && !isSelected ? (
                  <span
                    className="block h-1 w-1 rounded-full bg-gold/80"
                    title="Weekend (+25%)"
                  />
                ) : null}
                {isHighDemand && !disabled ? (
                  <span
                    className="block h-1 w-1 rounded-full bg-amber-400"
                    title="High demand (+15%)"
                  />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-white/5 bg-navy-200/30 px-3 py-2.5 text-[11px] text-ash-300">
      <Swatch
        sample={
          <span className="grid h-5 w-5 place-items-center rounded-md bg-emerald-500/[0.06] text-[9px] text-white ring-1 ring-inset ring-emerald-500/20">
            <span className="absolute h-1 w-1 translate-y-1.5 rounded-full bg-emerald-400/80" />
            <span className="relative">12</span>
          </span>
        }
        label="Available"
      />
      <Swatch
        sample={
          <span className="grid h-5 w-5 place-items-center rounded-md bg-red-500/15 text-[9px] text-red-300/70 ring-1 ring-inset ring-red-500/30 line-through">
            12
          </span>
        }
        label="Booked"
      />
      <Swatch
        sample={
          <span className="grid h-5 w-5 place-items-center rounded-md bg-gold text-[9px] font-semibold text-navy-300 shadow-gold">
            12
          </span>
        }
        label="Selected"
      />
      <Swatch
        sample={
          <span className="grid h-5 w-5 place-items-center rounded-md bg-gold/30 text-[9px] text-white ring-1 ring-inset ring-gold/40">
            12
          </span>
        }
        label="In range"
      />
      <DotItem dot="bg-gold/80" label="Weekend (+25%)" />
      <DotItem dot="bg-amber-400" label="High demand (+15%)" />
    </div>
  );
}

function Swatch({
  sample,
  label,
}: {
  sample: React.ReactNode;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="relative">{sample}</span>
      {label}
    </span>
  );
}

function DotItem({ dot, label }: { dot: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

function monthLabel(d: Date): string {
  return d.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
    >
      {direction === "left" ? (
        <polyline points="15 18 9 12 15 6" />
      ) : (
        <polyline points="9 18 15 12 9 6" />
      )}
    </svg>
  );
}
