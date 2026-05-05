import Link from "next/link";
import { notFound } from "next/navigation";
import VenueArtwork from "@/components/VenueArtwork";
import StatusBadge from "@/components/StatusBadge";
import StatusActions from "./StatusActions";
import { getBooking } from "@/lib/store";
import { getVenue } from "@/lib/venues.server";
import { getAddOns } from "@/lib/addons.server";
import { formatDateLong, formatDateRange } from "@/lib/dates";
import { formatKwd } from "@/lib/format";
import { TIMESLOT_LABELS } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function BookingDetailPage({
  params,
}: {
  params: { id: string };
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
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/bookings"
          className="text-xs font-semibold text-gold hover:text-gold-300"
        >
          ← Back to bookings
        </Link>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <span className="pill">Booking</span>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            <span className="font-mono text-gold">{booking.reference}</span>
          </h1>
          <p className="text-xs text-ash-400">
            Created {new Date(booking.createdAt).toLocaleString("en-GB")}
          </p>
        </div>
        <StatusBadge status={booking.status} size="md" />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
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
                  <p className="text-sm text-ash-300">{venue.description}</p>
                  <p className="text-xs text-gold">
                    Capacity {venue.capacity} · From {formatKwd(venue.basePrice)}/day
                  </p>
                </div>
              </div>
            )}
          </section>

          <section className="panel space-y-3">
            <h2 className="text-lg font-semibold text-white">Schedule</h2>
            <Row label="Dates" value={formatDateRange(booking.dateStart, booking.dateEnd)} />
            <Row label="Time slot" value={TIMESLOT_LABELS[booking.timeSlot]} />
            <Row label="Start" value={formatDateLong(booking.dateStart)} />
            <Row label="End" value={formatDateLong(booking.dateEnd)} />
            {booking.guests && (
              <Row label="Expected guests" value={String(booking.guests)} />
            )}
          </section>

          <section className="panel space-y-3">
            <h2 className="text-lg font-semibold text-white">Customer</h2>
            <Row label="Name" value={booking.name} />
            <Row label="Phone" value={booking.phone} />
            {booking.email && <Row label="Email" value={booking.email} />}
            {booking.notes && (
              <Row label="Notes" value={booking.notes} multiline />
            )}
          </section>

          {addOnDetails.length > 0 && (
            <section className="panel space-y-3">
              <h2 className="text-lg font-semibold text-white">Add-ons</h2>
              <ul className="space-y-2 text-sm">
                {addOnDetails.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-navy-200/40 px-3 py-2"
                  >
                    <div>
                      <p className="text-white">{a.name}</p>
                      <p className="text-[11px] text-ash-400">{a.description}</p>
                    </div>
                    <span className="text-gold whitespace-nowrap">
                      {formatKwd(a.price)}
                      {a.perDay ? "/day" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <div className="panel space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-gold">
              Total
            </p>
            <p className="text-3xl font-semibold gold-text">
              {formatKwd(booking.price)}
            </p>
            <div className="divider" />
            <Row label="Venue subtotal" value={formatKwd(booking.basePrice)} />
            <Row label="Add-ons" value={formatKwd(booking.addOnsPrice)} />
          </div>

          <div className="panel space-y-3">
            <h2 className="text-lg font-semibold text-white">Actions</h2>
            <p className="text-xs text-ash-400">
              Update the booking status. Cancellations free the venue
              automatically.
            </p>
            <StatusActions
              id={booking.id}
              initialStatus={booking.status}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  multiline,
}: {
  label: string;
  value: string;
  multiline?: boolean;
}) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 border-b border-white/5 pb-2 text-sm last:border-0 last:pb-0">
      <span className="text-ash-400">{label}</span>
      <span
        className={[
          "text-white",
          multiline ? "whitespace-pre-wrap" : "truncate",
        ].join(" ")}
      >
        {value}
      </span>
    </div>
  );
}
