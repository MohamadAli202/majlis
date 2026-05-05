"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";
import VenueArtwork from "@/components/VenueArtwork";
import { formatDateRange } from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import { TIMESLOT_LABELS } from "@/lib/pricing";
import type { AddOn, PriceBreakdown, TimeSlot, Venue } from "@/lib/types";

interface Props {
  venue: Venue;
  dateStart: string;
  dateEnd: string;
  timeSlot: TimeSlot;
  addOnIds: string[];
  allAddOns: AddOn[];
  breakdown: PriceBreakdown;
  initialUser?: { name: string; phone: string; email: string } | null;
}

export default function BookingForm({
  venue,
  dateStart,
  dateEnd,
  timeSlot,
  addOnIds,
  allAddOns,
  breakdown,
  initialUser,
}: Props) {
  const router = useRouter();
  const { show: showToast } = useToast();

  const [name, setName] = useState(initialUser?.name ?? "");
  const [phone, setPhone] = useState(initialUser?.phone ?? "");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [guests, setGuests] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState<{
    name?: boolean;
    phone?: boolean;
    email?: boolean;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const nameError =
    touched.name && name.trim().length < 2
      ? "Please enter your full name."
      : null;
  const phoneError =
    touched.phone && !/^[+\d\s-]{6,20}$/.test(phone.trim())
      ? "Please enter a valid phone number."
      : null;
  const emailError =
    touched.email && email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "Please enter a valid email address."
      : null;

  const canSubmit =
    !nameError &&
    !phoneError &&
    !emailError &&
    name.trim().length >= 2 &&
    /^[+\d\s-]{6,20}$/.test(phone.trim());

  const selectedAddOns = allAddOns.filter((a) => addOnIds.includes(a.id));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, phone: true, email: true });
    if (!canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      // Simulate payment processing
      await new Promise((r) => setTimeout(r, 950));

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email: email.trim() || undefined,
          venueId: venue.id,
          dateStart,
          dateEnd,
          timeSlot,
          guests: guests ? Number(guests) : undefined,
          addOns: addOnIds,
          notes: notes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not complete booking.");
      showToast("Payment successful — your booking is confirmed!", "success");
      router.push(`/confirmation/${data.booking.id}?new=1`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setSubmitError(msg);
      showToast(msg, "error");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        {/* Pre-filled summary card */}
        <section className="panel space-y-4">
          <div className="flex items-start gap-4">
            <VenueArtwork venue={venue} size="sm" className="w-32 shrink-0" />
            <div className="flex-1 space-y-1">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">
                Reserved for you
              </p>
              <p className="text-base font-semibold text-white">
                {venue.name}
              </p>
              <p className="text-xs text-ash-300">
                {formatDateRange(dateStart, dateEnd)} ·{" "}
                {venue.supportsTimeSlots ? TIMESLOT_LABELS[timeSlot] : "Full day"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.back()}
              className="text-xs font-semibold text-gold hover:text-gold-300"
            >
              Edit
            </button>
          </div>
        </section>

        <section className="panel space-y-5">
          <h2 className="text-lg font-semibold text-white">Your details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                autoComplete="name"
                className={[
                  "input",
                  nameError ? "border-red-400/60" : "",
                ].join(" ")}
                placeholder="e.g. Mohamad Ali"
                value={name}
                onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                onChange={(e) => setName(e.target.value)}
              />
              {nameError && (
                <p className="mt-1 text-xs text-red-300">{nameError}</p>
              )}
            </div>
            <div>
              <label htmlFor="phone" className="label">
                Phone
              </label>
              <input
                id="phone"
                type="tel"
                required
                autoComplete="tel"
                className={[
                  "input",
                  phoneError ? "border-red-400/60" : "",
                ].join(" ")}
                placeholder="+965 9000 0000"
                value={phone}
                onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
                onChange={(e) => setPhone(e.target.value)}
              />
              {phoneError && (
                <p className="mt-1 text-xs text-red-300">{phoneError}</p>
              )}
            </div>
            <div>
              <label htmlFor="email" className="label">
                Email (optional)
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={[
                  "input",
                  emailError ? "border-red-400/60" : "",
                ].join(" ")}
                placeholder="you@example.com"
                value={email}
                onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailError && (
                <p className="mt-1 text-xs text-red-300">{emailError}</p>
              )}
            </div>
            <div>
              <label htmlFor="guests" className="label">
                Expected guests (optional)
              </label>
              <input
                id="guests"
                type="number"
                min={1}
                max={1500}
                inputMode="numeric"
                className="input"
                placeholder="e.g. 350"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label htmlFor="notes" className="label">
              Notes for our team (optional)
            </label>
            <textarea
              id="notes"
              rows={4}
              className="input resize-y"
              placeholder="Run-of-show, dietary preferences, VIP arrangements…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </section>

        <section className="panel space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Selected add-ons</h2>
            <button
              type="button"
              onClick={() => router.back()}
              className="text-xs font-semibold text-gold hover:text-gold-300"
            >
              Change
            </button>
          </div>
          {selectedAddOns.length === 0 ? (
            <p className="rounded-lg border border-dashed border-white/10 bg-navy-200/40 p-4 text-sm text-ash-300">
              No add-ons selected. Your event manager can add services later.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {selectedAddOns.map((a) => (
                <li
                  key={a.id}
                  className="flex items-start justify-between gap-3 rounded-lg bg-navy-200/40 px-3 py-2"
                >
                  <span className="text-white">{a.name}</span>
                  <span className="text-gold">
                    {formatKwd(a.price)}
                    {a.perDay ? "/day" : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel space-y-4">
          <h2 className="text-lg font-semibold text-white">Payment</h2>
          <p className="text-sm text-ash-300">
            For this preview, payment is simulated. In production this is a
            secure card capture handled by our PCI-compliant partner. Your
            booking is only confirmed after a successful authorisation.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <MockField label="Card holder" value={name || "—"} />
            <MockField label="Card number" value="4242 4242 4242 4242" mono />
            <MockField label="Expiry" value="12 / 28" mono />
            <MockField label="CVC" value="•••" mono />
          </div>
        </section>

        {submitError && (
          <p className="rounded-md border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {submitError}
          </p>
        )}
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="panel space-y-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
              Order total
            </p>
            <h3 className="mt-1 text-lg font-semibold text-white">
              Final price
            </h3>
          </div>

          <ul className="space-y-2 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-ash-300">Venue ({breakdown.days.length} day{breakdown.days.length === 1 ? "" : "s"})</span>
              <span className="font-medium text-white">
                {formatKwd(breakdown.venueSubtotal)}
              </span>
            </li>
            {breakdown.addOns.map((a) => (
              <li key={a.id} className="flex items-center justify-between">
                <span className="text-ash-300">{a.name}</span>
                <span className="font-medium text-white">
                  {formatKwd(a.price)}
                </span>
              </li>
            ))}
          </ul>

          <div className="divider" />

          <div className="flex items-center justify-between">
            <p className="text-sm text-ash-300">Total due today</p>
            <p className="text-2xl font-semibold gold-text">
              {formatKwd(breakdown.total)}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full"
          >
            {submitting ? "Processing payment…" : "Confirm & Pay"}
          </button>

          <p className="text-[11px] leading-relaxed text-ash-400">
            By confirming you agree to Majlis reservation terms.
            Cancel up to 7 days before the event for a full refund.
          </p>
        </div>
      </aside>
    </form>
  );
}

function MockField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <p className="label">{label}</p>
      <div
        className={[
          "rounded-lg border border-white/10 bg-navy-200/40 px-3 py-2.5 text-sm text-ash-100",
          mono ? "font-mono tracking-wider" : "",
        ].join(" ")}
      >
        {value}
      </div>
    </div>
  );
}
