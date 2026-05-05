"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Calendar from "@/components/Calendar";
import VenueDetailModal from "@/components/VenueDetailModal";
import { formatDateRange, formatDateShort } from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import { TIMESLOT_LABELS } from "@/lib/pricing";
import type {
  AddOn,
  PriceBreakdown,
  TimeSlot,
  Venue,
  VenueType,
} from "@/lib/types";

interface VenueAvailability {
  venueId: string;
  bookedDates: string[];
}

interface Props {
  venues: Venue[];
  addOns: AddOn[];
  venueAvailability: VenueAvailability[];
  highDemandDates: string[];
  initialVenueId?: string;
  initialType?: VenueType;
}

const ALL_TYPES: { id: VenueType | "all"; label: string }[] = [
  { id: "all", label: "All venues" },
  { id: "wedding", label: "Weddings" },
  { id: "conference", label: "Conferences" },
  { id: "meeting", label: "Meetings" },
  { id: "training", label: "Training" },
];

const TIMESLOT_OPTIONS: TimeSlot[] = ["full-day", "morning", "afternoon", "evening"];

export default function BookingPicker({
  venues,
  addOns,
  venueAvailability,
  highDemandDates,
  initialVenueId,
  initialType,
}: Props) {
  const [filterType, setFilterType] = useState<VenueType | "all">(
    initialType ?? "all"
  );
  const [venueId, setVenueId] = useState<string | null>(
    initialVenueId ?? null
  );
  const [dateStart, setDateStart] = useState<string | null>(null);
  const [dateEnd, setDateEnd] = useState<string | null>(null);
  const [bookingMode, setBookingMode] = useState<"single" | "range">("single");
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("full-day");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [breakdown, setBreakdown] = useState<PriceBreakdown | null>(null);
  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [previewVenueId, setPreviewVenueId] = useState<string | null>(null);

  const router = useRouter();
  const venue = useMemo(
    () => venues.find((v) => v.id === venueId) ?? null,
    [venues, venueId]
  );
  const previewVenue = useMemo(
    () => venues.find((v) => v.id === previewVenueId) ?? null,
    [venues, previewVenueId]
  );

  const filteredVenues = useMemo(
    () =>
      filterType === "all"
        ? venues
        : venues.filter((v) => v.type === filterType),
    [venues, filterType]
  );

  const bookedDates = useMemo(() => {
    if (!venueId) return new Set<string>();
    const av = venueAvailability.find((a) => a.venueId === venueId);
    return new Set(av?.bookedDates ?? []);
  }, [venueId, venueAvailability]);

  const highDemandSet = useMemo(
    () => new Set(highDemandDates),
    [highDemandDates]
  );

  // Reset slot to full-day when venue doesn't support time slots
  useEffect(() => {
    if (venue && !venue.supportsTimeSlots) setTimeSlot("full-day");
  }, [venue]);

  // Live pricing
  useEffect(() => {
    if (!venueId || !dateStart || !dateEnd) {
      setBreakdown(null);
      return;
    }
    let cancelled = false;
    setPricingLoading(true);
    setPricingError(null);
    fetch("/api/pricing", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        venueId,
        dateStart,
        dateEnd,
        timeSlot,
        addOns: selectedAddOns,
      }),
    })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Could not price booking.");
        return data as { breakdown: PriceBreakdown };
      })
      .then((data) => {
        if (cancelled) return;
        setBreakdown(data.breakdown);
      })
      .catch((e) => {
        if (cancelled) return;
        setPricingError(e instanceof Error ? e.message : "Pricing failed.");
        setBreakdown(null);
      })
      .finally(() => {
        if (!cancelled) setPricingLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [venueId, dateStart, dateEnd, timeSlot, selectedAddOns]);

  function toggleAddOn(id: string) {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleContinue() {
    if (!venue || !dateStart || !dateEnd || !breakdown) return;
    const params = new URLSearchParams({
      venue: venue.id,
      start: dateStart,
      end: dateEnd,
      slot: timeSlot,
      addons: selectedAddOns.join(","),
    });
    router.push(`/booking/details?${params.toString()}`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <Stepper venue={venue} dateStart={dateStart} dateEnd={dateEnd} />

        {/* Venue picker */}
        <section className="panel space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white">
                1. Choose your venue
              </h2>
              <p className="text-xs text-ash-400">
                {filteredVenues.length} venue
                {filteredVenues.length === 1 ? "" : "s"} ·{" "}
                {ALL_TYPES.find((t) => t.id === filterType)?.label}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_TYPES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilterType(t.id)}
                  className={[
                    "rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition",
                    filterType === t.id
                      ? "border-gold bg-gold/15 text-gold"
                      : "border-white/10 text-ash-300 hover:border-gold/40 hover:text-white",
                  ].join(" ")}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredVenues.map((v) => {
              const active = venueId === v.id;
              return (
                <button
                  type="button"
                  key={v.id}
                  onClick={() => setPreviewVenueId(v.id)}
                  aria-label={`Preview ${v.name}`}
                  className={[
                    "group relative flex h-full flex-col overflow-hidden rounded-xl border text-left transition",
                    active
                      ? "border-gold bg-navy-200/80 ring-1 ring-gold/40"
                      : "border-white/10 bg-navy-200/40 hover:border-gold/40",
                  ].join(" ")}
                >
                  {/* Cover photo */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-navy-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={v.gallery[0]}
                      alt={v.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-300 via-navy-300/30 to-transparent" />

                    {/* Photo count badge */}
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                      <CameraIcon /> {v.gallery.length}
                    </span>

                    {/* Selected badge */}
                    {active && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-navy-300 shadow-gold">
                        ✓ Selected
                      </span>
                    )}

                    {/* "View photos" hover hint */}
                    <span className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-gold/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-navy-300 opacity-0 transition group-hover:opacity-100">
                      View photos →
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-white">
                        {v.name}
                      </span>
                      <span className="rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">
                        {v.capacity}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs text-ash-300">
                      {v.description}
                    </p>
                    <p className="mt-auto text-xs font-semibold text-gold">
                      From {formatKwd(v.basePrice)}/day
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <VenueDetailModal
          venue={previewVenue}
          onClose={() => setPreviewVenueId(null)}
          onSelect={(id) => {
            setVenueId(id);
            setDateStart(null);
            setDateEnd(null);
          }}
        />

        {/* Calendar */}
        <section className="panel space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white">
                2. Pick your dates
              </h2>
              <p className="text-xs text-ash-400">
                {bookingMode === "single"
                  ? "Click a single day for one-day events like meetings or conferences."
                  : "Click a start date, then click an end date for multi-day events like weddings."}
              </p>
            </div>
            {dateStart && (
              <button
                type="button"
                onClick={() => {
                  setDateStart(null);
                  setDateEnd(null);
                }}
                className="text-xs font-semibold text-gold hover:text-gold-300"
              >
                Clear dates
              </button>
            )}
          </div>

          {/* Single-day vs Multi-day mode toggle */}
          <div className="inline-flex w-full overflow-hidden rounded-lg border border-white/10 bg-navy-200/40 p-0.5 sm:w-auto">
            <ModeButton
              active={bookingMode === "single"}
              onClick={() => {
                setBookingMode("single");
                // collapse any range to its start day
                if (dateStart) setDateEnd(dateStart);
              }}
              label="Single day"
              hint="One-day events"
            />
            <ModeButton
              active={bookingMode === "range"}
              onClick={() => {
                setBookingMode("range");
                // keep start, clear end so user can pick a new end date
                if (dateStart && dateEnd === dateStart) setDateEnd(null);
              }}
              label="Multi-day"
              hint="Weddings & multi-day events"
            />
          </div>

          {!venueId ? (
            <p className="rounded-lg border border-dashed border-white/10 bg-navy-200/40 p-8 text-center text-sm text-ash-300">
              Select a venue first to see live availability.
            </p>
          ) : (
            <Calendar
              mode={bookingMode}
              startDate={dateStart}
              endDate={dateEnd}
              bookedDates={bookedDates}
              highDemandDates={highDemandSet}
              onChange={(s, e) => {
                setDateStart(s);
                setDateEnd(e);
              }}
            />
          )}
        </section>

        {/* Time slot */}
        {venue?.supportsTimeSlots && (
          <section className="panel space-y-4">
            <h2 className="text-lg font-semibold text-white">
              3. Choose a time slot
            </h2>
            <div className="grid gap-2 sm:grid-cols-4">
              {TIMESLOT_OPTIONS.map((s) => (
                <button
                  type="button"
                  key={s}
                  onClick={() => setTimeSlot(s)}
                  className={[
                    "rounded-lg border px-3 py-3 text-left text-sm transition",
                    timeSlot === s
                      ? "border-gold bg-gold/10 text-gold"
                      : "border-white/10 bg-navy-200/40 text-ash-200 hover:border-gold/40",
                  ].join(" ")}
                >
                  <span className="block text-sm font-semibold">
                    {timeslotTitle(s)}
                  </span>
                  <span className="block text-[11px] text-ash-400">
                    {timeslotHours(s)}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Add-ons */}
        <section className="panel space-y-4">
          <h2 className="text-lg font-semibold text-white">
            {venue?.supportsTimeSlots ? "4." : "3."} Add-ons (optional)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {addOns.map((a) => {
              const checked = selectedAddOns.includes(a.id);
              return (
                <label
                  key={a.id}
                  className={[
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition",
                    checked
                      ? "border-gold bg-gold/10"
                      : "border-white/10 bg-navy-200/40 hover:border-gold/40",
                  ].join(" ")}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleAddOn(a.id)}
                    className="mt-1 h-4 w-4 accent-[#BFA37A]"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-white">
                        {a.name}
                      </p>
                      <p className="text-xs font-semibold text-gold">
                        {formatKwd(a.price)}
                        {a.perDay ? "/day" : ""}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-ash-300">
                      {a.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      </div>

      {/* Sticky pricing summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <SummaryPanel
          venue={venue}
          dateStart={dateStart}
          dateEnd={dateEnd}
          timeSlot={timeSlot}
          breakdown={breakdown}
          pricingLoading={pricingLoading}
          pricingError={pricingError}
          onContinue={handleContinue}
          canContinue={Boolean(venue && dateStart && dateEnd && breakdown)}
        />
      </aside>
    </div>
  );
}

function Stepper({
  venue,
  dateStart,
  dateEnd,
}: {
  venue: Venue | null;
  dateStart: string | null;
  dateEnd: string | null;
}) {
  const steps = [
    { label: "Venue", done: Boolean(venue) },
    { label: "Dates", done: Boolean(dateStart && dateEnd) },
    { label: "Details", done: false },
  ];
  return (
    <ol className="flex items-center gap-2 text-xs">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-2">
          <span
            className={[
              "flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold uppercase tracking-wider",
              s.done
                ? "border-gold bg-gold/10 text-gold"
                : "border-white/10 bg-navy-200/40 text-ash-300",
            ].join(" ")}
          >
            <span
              className={[
                "grid h-4 w-4 place-items-center rounded-full text-[10px]",
                s.done
                  ? "bg-gold text-navy-300"
                  : "bg-white/10 text-ash-300",
              ].join(" ")}
            >
              {i + 1}
            </span>
            {s.label}
          </span>
          {i < steps.length - 1 && (
            <span aria-hidden className="h-px w-6 bg-white/10" />
          )}
        </li>
      ))}
    </ol>
  );
}

function SummaryPanel({
  venue,
  dateStart,
  dateEnd,
  timeSlot,
  breakdown,
  pricingLoading,
  pricingError,
  onContinue,
  canContinue,
}: {
  venue: Venue | null;
  dateStart: string | null;
  dateEnd: string | null;
  timeSlot: TimeSlot;
  breakdown: PriceBreakdown | null;
  pricingLoading: boolean;
  pricingError: string | null;
  onContinue: () => void;
  canContinue: boolean;
}) {
  return (
    <div className="panel space-y-5">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
          Live quote
        </p>
        <h3 className="mt-1 text-lg font-semibold text-white">
          Booking summary
        </h3>
      </div>

      <Row label="Venue" value={venue?.name ?? "—"} />
      <Row
        label="Dates"
        value={dateStart && dateEnd ? formatDateRange(dateStart, dateEnd) : "—"}
      />
      <Row
        label="Time slot"
        value={
          venue?.supportsTimeSlots
            ? TIMESLOT_LABELS[timeSlot]
            : "Full day (whole venue)"
        }
      />

      <div className="divider" />

      {pricingLoading && (
        <p className="animate-pulse text-sm text-ash-300">
          Calculating live price…
        </p>
      )}
      {pricingError && (
        <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {pricingError}
        </p>
      )}

      {breakdown && !pricingLoading && (
        <div className="space-y-2 text-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ash-400">
            Per-day breakdown
          </p>
          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {breakdown.days.map((d) => (
              <div
                key={d.date}
                className="flex items-center justify-between gap-2 rounded-md bg-navy-200/40 px-3 py-2 text-xs"
              >
                <span className="text-ash-300">{formatDateShort(d.date)}</span>
                <span className="flex items-center gap-1.5 font-medium text-white">
                  {d.isWeekend && (
                    <span title="Weekend (+25%)" className="text-gold">
                      ★
                    </span>
                  )}
                  {d.isHighDemand && (
                    <span title="High demand (+15%)" className="text-amber-300">
                      ⚡
                    </span>
                  )}
                  {formatKwd(d.total)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1.5 text-xs">
            <Line
              label={`Days subtotal × ${breakdown.timeSlotMultiplier === 1 ? "1.0" : breakdown.timeSlotMultiplier}`}
              value={formatKwd(breakdown.venueSubtotal)}
            />
            {breakdown.addOns.length > 0 && (
              <>
                <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-ash-400">
                  Add-ons
                </div>
                {breakdown.addOns.map((a) => (
                  <Line key={a.id} label={a.name} value={formatKwd(a.price)} />
                ))}
              </>
            )}
          </div>

          <div className="divider !my-3" />
          <div className="flex items-center justify-between">
            <p className="text-sm text-ash-300">Total</p>
            <p className="text-2xl font-semibold gold-text">
              {formatKwd(breakdown.total)}
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={!canContinue}
        onClick={onContinue}
        className="btn-primary w-full"
      >
        Continue to details
      </button>

      {dateStart && dateEnd && (
        <p className="text-[11px] leading-relaxed text-ash-400">
          Your dates are reserved for the next 10 minutes while you complete the
          booking.
        </p>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-ash-400">{label}</span>
      <span className="max-w-[60%] text-right font-medium text-white">
        {value}
      </span>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-ash-300">
      <span>{label}</span>
      <span className="font-medium text-white">{value}</span>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  label,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "flex flex-1 flex-col items-center gap-0.5 rounded-md px-4 py-2 text-center transition sm:items-start",
        active
          ? "bg-gold text-navy-300 shadow-gold"
          : "text-ash-200 hover:bg-white/5 hover:text-white",
      ].join(" ")}
    >
      <span className="text-sm font-semibold">{label}</span>
      <span
        className={[
          "text-[10px] uppercase tracking-wider",
          active ? "text-navy-300/80" : "text-ash-400",
        ].join(" ")}
      >
        {hint}
      </span>
    </button>
  );
}

function CameraIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3 w-3"
      aria-hidden
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function timeslotTitle(s: TimeSlot): string {
  if (s === "full-day") return "Full day";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function timeslotHours(s: TimeSlot): string {
  switch (s) {
    case "morning":
      return "8 AM – 12 PM";
    case "afternoon":
      return "1 PM – 5 PM";
    case "evening":
      return "6 PM – 10 PM";
    case "full-day":
      return "All-day exclusive";
  }
}
