import { listBookings, listSlotOverrides } from "@/lib/store";
import { nDaysFromToday } from "@/lib/dates";
import { getVenues } from "@/lib/venues.server";
import SlotManager from "./SlotManager";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SlotManagerPage() {
  const dates = nDaysFromToday(21);
  const [overrides, allBookings, venues] = await Promise.all([
    listSlotOverrides(),
    listBookings(),
    getVenues(),
  ]);
  const active = allBookings.filter((b) => b.status !== "cancelled");

  function venueBookingsOn(venueId: string, date: string): Booking[] {
    return active.filter(
      (b) =>
        b.venueId === venueId && b.dateStart <= date && date <= b.dateEnd
    );
  }

  const grid = venues.map((v) => ({
    venueId: v.id,
    name: v.name,
    type: v.type,
    capacity: v.capacity,
    days: dates.map((d) => {
      const override = overrides.find(
        (o) => o.venueId === v.id && o.date === d
      );
      const isClosed = override !== undefined && !override.isAvailable;
      const venueBookings = venueBookingsOn(v.id, d);
      const fullDayBlocked = venueBookings.some(
        (b) => b.timeSlot === "full-day"
      );
      return {
        date: d,
        isClosed,
        isBooked: fullDayBlocked,
        partialBookings: venueBookings.length,
      };
    }),
  }));

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <span className="pill">Slot manager</span>
        <h1 className="text-3xl font-semibold tracking-tight text-white">
          Venue availability
        </h1>
        <p className="text-sm text-ash-300">
          Toggle a slot to <strong className="text-white">close</strong> or{" "}
          <strong className="text-white">re-open</strong> a venue on a specific
          date. Booked days are read-only.
        </p>
      </header>

      <SlotManager dates={dates} initialGrid={grid} />
    </div>
  );
}
