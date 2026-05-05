import { NextResponse } from "next/server";
import { nDaysFromToday } from "@/lib/dates";
import {
  bookingsForDate,
  bookingsForVenueOnDate,
  getSlotOverride,
  listSlotOverrides,
  setSlotAvailable,
  listBookings,
} from "@/lib/store";
import { getVenue, getVenues } from "@/lib/venues.server";
import { HIGH_DEMAND_THRESHOLD } from "@/lib/pricing";
import type { Booking } from "@/lib/types";

export const dynamic = "force-dynamic";

interface DaySummary {
  date: string;
  isAvailable: boolean;
  isClosed: boolean;
  bookingCount: number;
  isHighDemand: boolean;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const venueId = searchParams.get("venue");
  const range = Number(searchParams.get("range") ?? "60");
  const horizon = Number.isFinite(range)
    ? Math.min(Math.max(range, 14), 120)
    : 60;
  const dates = nDaysFromToday(horizon);

  // Load everything once, then derive per-day slices in memory.
  // This avoids hitting Supabase 60+ times for a single page paint.
  const [allBookings, overrides] = await Promise.all([
    listBookings(),
    listSlotOverrides(),
  ]);

  const activeBookings = allBookings.filter((b) => b.status !== "cancelled");

  function bookingsOnDate(date: string): Booking[] {
    return activeBookings.filter(
      (b) => b.dateStart <= date && date <= b.dateEnd
    );
  }

  if (venueId) {
    const venue = await getVenue(venueId);
    if (!venue) {
      return NextResponse.json({ error: "Unknown venue." }, { status: 400 });
    }

    const days: DaySummary[] = dates.map((d) => {
      const dayBookings = bookingsOnDate(d);
      const venueBookings = dayBookings.filter((b) => b.venueId === venueId);
      const override = overrides.find(
        (o) => o.venueId === venueId && o.date === d
      );
      const isClosed = override !== undefined && !override.isAvailable;
      const fullDayBlocked = venueBookings.some(
        (b) => b.timeSlot === "full-day"
      );
      return {
        date: d,
        isAvailable: !isClosed && !fullDayBlocked,
        isClosed,
        bookingCount: dayBookings.length,
        isHighDemand: dayBookings.length >= HIGH_DEMAND_THRESHOLD,
      };
    });

    return NextResponse.json({ venueId, venueName: venue.name, days });
  }

  // No venue → summary across all venues
  const venues = await getVenues();
  const summary = venues.map((v) => ({
    venueId: v.id,
    name: v.name,
    days: dates.map((d) => {
      const override = overrides.find(
        (o) => o.venueId === v.id && o.date === d
      );
      const isClosed = override !== undefined && !override.isAvailable;
      const venueBookings = bookingsOnDate(d).filter(
        (b) => b.venueId === v.id
      );
      return {
        date: d,
        isClosed,
        bookingCount: venueBookings.length,
      };
    }),
  }));

  return NextResponse.json({ venues: summary, range: dates });
}

export async function POST(req: Request) {
  let body: { venueId?: string; date?: string; isAvailable?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.venueId || !(await getVenue(body.venueId))) {
    return NextResponse.json({ error: "Unknown venue." }, { status: 400 });
  }
  if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }
  if (typeof body.isAvailable !== "boolean") {
    return NextResponse.json(
      { error: "isAvailable must be a boolean." },
      { status: 400 }
    );
  }
  await setSlotAvailable(body.venueId, body.date, body.isAvailable);
  return NextResponse.json({ ok: true });
}

// Silence unused-import warnings for helpers no longer called directly.
// (They're still re-exported in case admin pages add fine-grained reads.)
void bookingsForDate;
void bookingsForVenueOnDate;
void getSlotOverride;
