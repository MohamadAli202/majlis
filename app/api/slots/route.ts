import { NextResponse } from "next/server";
import { nDaysFromToday } from "@/lib/dates";
import {
  bookingsForDate,
  bookingsForVenueOnDate,
  getSlotOverride,
} from "@/lib/store";
import { getVenue, VENUES } from "@/lib/venues";
import { HIGH_DEMAND_THRESHOLD } from "@/lib/pricing";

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
  const horizon = Number.isFinite(range) ? Math.min(Math.max(range, 14), 120) : 60;
  const dates = nDaysFromToday(horizon);

  if (venueId) {
    const venue = getVenue(venueId);
    if (!venue) {
      return NextResponse.json({ error: "Unknown venue." }, { status: 400 });
    }

    const days: DaySummary[] = dates.map((d) => {
      const venueBookings = bookingsForVenueOnDate(venueId, d);
      const dayBookings = bookingsForDate(d);
      const override = getSlotOverride(venueId, d);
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

    return NextResponse.json({
      venueId,
      venueName: venue.name,
      days,
    });
  }

  // No venue → summary across all venues
  const summary = VENUES.map((v) => ({
    venueId: v.id,
    name: v.name,
    days: dates.map((d) => {
      const override = getSlotOverride(v.id, d);
      const isClosed = override !== undefined && !override.isAvailable;
      const venueBookings = bookingsForVenueOnDate(v.id, d);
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
  const { setSlotAvailable } = await import("@/lib/store");
  let body: { venueId?: string; date?: string; isAvailable?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.venueId || !getVenue(body.venueId)) {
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
  setSlotAvailable(body.venueId, body.date, body.isAvailable);
  return NextResponse.json({ ok: true });
}
