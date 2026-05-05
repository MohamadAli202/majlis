import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AIAssistant from "@/components/AIAssistant";
import BookingPicker from "./BookingPicker";
import { getVenue, getVenues } from "@/lib/venues.server";
import { getAddOns } from "@/lib/addons.server";
import { listBookings, listSlotOverrides } from "@/lib/store";
import { nDaysFromToday } from "@/lib/dates";
import type { VenueType } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: { venue?: string; type?: string };
}) {
  const horizon = nDaysFromToday(60);
  const [allBookings, overrides, venues, addOns] = await Promise.all([
    listBookings(),
    listSlotOverrides(),
    getVenues(),
    getAddOns(),
  ]);

  // Per-venue calendar data
  const venueAvailability = venues.map((v) => {
    const bookedFullDay = new Set<string>();
    const closed = new Set<string>();
    for (const b of allBookings) {
      if (b.venueId !== v.id || b.status === "cancelled") continue;
      const days = horizon.filter(
        (d) => d >= b.dateStart && d <= b.dateEnd
      );
      for (const d of days) {
        if (b.timeSlot === "full-day") bookedFullDay.add(d);
      }
    }
    for (const o of overrides) {
      if (o.venueId === v.id && !o.isAvailable) closed.add(o.date);
    }
    return {
      venueId: v.id,
      bookedDates: Array.from(new Set([...bookedFullDay, ...closed])),
    };
  });

  // High-demand dates (across all venues)
  const demandByDate = new Map<string, number>();
  for (const b of allBookings) {
    if (b.status === "cancelled") continue;
    const days = horizon.filter((d) => d >= b.dateStart && d <= b.dateEnd);
    for (const d of days)
      demandByDate.set(d, (demandByDate.get(d) ?? 0) + 1);
  }
  const highDemandDates = Array.from(demandByDate.entries())
    .filter(([, n]) => n >= 3)
    .map(([d]) => d);

  const initialVenue = searchParams.venue
    ? (await getVenue(searchParams.venue))?.id
    : undefined;
  const initialType = (searchParams.type as VenueType | undefined) ?? undefined;

  return (
    <>
      <Navbar />
      <main className="bg-navy-300">
        <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <header className="mb-10 max-w-3xl space-y-3">
            <span className="pill">Book a venue</span>
            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Reserve in three steps.
            </h1>
            <p className="text-base text-ash-300">
              Choose a venue, pick your dates, and our concierge takes it from
              there. Pricing updates live as you go.
            </p>
          </header>

          <BookingPicker
            venues={venues}
            addOns={addOns}
            venueAvailability={venueAvailability}
            highDemandDates={highDemandDates}
            initialVenueId={initialVenue}
            initialType={initialType}
          />
        </div>
      </main>
      <Footer />
      <AIAssistant context={{ venueId: initialVenue, venueType: initialType }} />
    </>
  );
}
