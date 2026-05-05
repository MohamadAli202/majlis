import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VenueArtwork from "@/components/VenueArtwork";
import StatusBadge from "@/components/StatusBadge";
import FlashToast from "./FlashToast";
import { getBooking } from "@/lib/store";
import { getVenue } from "@/lib/venues.server";
import { getAddOns } from "@/lib/addons.server";
import { formatDateRange } from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import { TIMESLOT_LABELS } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { new?: string };
}) {
  const booking = await getBooking(params.id);
  if (!booking) notFound();
  const [venue, allAddOns] = await Promise.all([
    getVenue(booking.venueId),
    getAddOns(),
  ]);

  const addOnDetails = booking.addOns
    .map((id) => allAddOns.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <>
      <Navbar />
      <main className="bg-navy-300">
        <div className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 lg:py-20">
          {searchParams.new && (
            <FlashToast
              message={`Booking confirmed — ${booking.reference}`}
            />
          )}

          <div className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-navy-100/80 to-navy-300/80 p-8 sm:p-12">
            <div className="absolute inset-0 bg-hero-glow opacity-50" aria-hidden />
            <div className="relative space-y-6">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-gold-gradient text-navy-300 shadow-gold">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <StatusBadge status={booking.status} size="md" />
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-gold">
                  Reservation reference
                </p>
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  <span className="font-mono">{booking.reference}</span>
                </h1>
                <p className="max-w-xl text-base text-ash-200">
                  Your booking is confirmed. Our team will contact you shortly
                  on{" "}
                  <span className="font-medium text-white">
                    {booking.phone}
                  </span>{" "}
                  to walk through the run-of-show.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="space-y-6">
              <section className="panel space-y-4">
                <h2 className="text-lg font-semibold text-white">Venue</h2>
                {venue && (
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <VenueArtwork venue={venue} size="sm" className="sm:w-56" />
                    <div className="flex-1 space-y-2">
                      <p className="text-base font-semibold text-white">
                        {venue.name}
                      </p>
                      <p className="text-sm text-ash-300">
                        {venue.description}
                      </p>
                      <p className="text-xs text-gold">
                        Capacity {venue.capacity} · From{" "}
                        {formatKwd(venue.basePrice)}/day
                      </p>
                    </div>
                  </div>
                )}
              </section>

              <section className="panel space-y-3">
                <h2 className="text-lg font-semibold text-white">
                  Schedule
                </h2>
                <Row
                  label="Dates"
                  value={formatDateRange(booking.dateStart, booking.dateEnd)}
                />
                <Row label="Time slot" value={TIMESLOT_LABELS[booking.timeSlot]} />
                {booking.guests && (
                  <Row
                    label="Expected guests"
                    value={String(booking.guests)}
                  />
                )}
                {booking.notes && <Row label="Notes" value={booking.notes} />}
              </section>

              <section className="panel space-y-3">
                <h2 className="text-lg font-semibold text-white">
                  Customer
                </h2>
                <Row label="Name" value={booking.name} />
                <Row label="Phone" value={booking.phone} />
                {booking.email && <Row label="Email" value={booking.email} />}
              </section>

              {addOnDetails.length > 0 && (
                <section className="panel space-y-3">
                  <h2 className="text-lg font-semibold text-white">
                    Add-ons
                  </h2>
                  <ul className="space-y-2 text-sm">
                    {addOnDetails.map((a) => (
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
                </section>
              )}
            </div>

            <aside className="space-y-4">
              <div className="panel space-y-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
                  Total paid
                </p>
                <p className="text-3xl font-semibold gold-text">
                  {formatKwd(booking.price)}
                </p>
                <div className="divider" />
                <Row
                  label="Venue"
                  value={formatKwd(booking.basePrice)}
                />
                <Row label="Add-ons" value={formatKwd(booking.addOnsPrice)} />
                <Row
                  label="Reference"
                  value={booking.reference}
                  mono
                />
              </div>

              <div className="panel space-y-3 text-sm text-ash-300">
                <p className="font-semibold text-white">What happens next</p>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>Your event manager will call within 5 minutes.</li>
                  <li>We&apos;ll send a digital event brief by SMS & email.</li>
                  <li>
                    Cancel or reschedule up to 7 days before for a full refund.
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-2">
                <Link href="/" className="btn-secondary w-full">
                  Back to home
                </Link>
                <Link href="/booking" className="btn-primary w-full">
                  Book another venue
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-white/5 pb-2 text-sm last:border-0 last:pb-0">
      <span className="text-ash-400">{label}</span>
      <span
        className={[
          "max-w-[60%] text-right text-white",
          mono ? "font-mono" : "",
        ].join(" ")}
      >
        {value}
      </span>
    </div>
  );
}
