import { NextResponse } from "next/server";
import { calculatePriceSync } from "@/lib/pricing";
import { bookingsForDate } from "@/lib/store";
import { getVenue } from "@/lib/venues.server";
import { daysBetween } from "@/lib/dates";
import type { TimeSlot } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: {
    venueId?: string;
    dateStart?: string;
    dateEnd?: string;
    timeSlot?: TimeSlot;
    addOns?: string[];
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body.venueId || !(await getVenue(body.venueId))) {
    return NextResponse.json({ error: "Unknown venue." }, { status: 400 });
  }
  if (
    !body.dateStart ||
    !body.dateEnd ||
    !/^\d{4}-\d{2}-\d{2}$/.test(body.dateStart) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(body.dateEnd)
  ) {
    return NextResponse.json({ error: "Invalid dates." }, { status: 400 });
  }

  try {
    // Pre-fetch booking counts for every day so the sync pricing engine
    // can read them without a database round-trip.
    const days = daysBetween(body.dateStart, body.dateEnd);
    const counts = new Map<string, number>();
    await Promise.all(
      days.map(async (d) => {
        const list = await bookingsForDate(d);
        counts.set(d, list.length);
      })
    );

    const breakdown = calculatePriceSync({
      venueId: body.venueId,
      dateStart: body.dateStart,
      dateEnd: body.dateEnd,
      timeSlot: (body.timeSlot ?? "full-day") as TimeSlot,
      addOns: body.addOns ?? [],
      bookingsForDateCount: (date) => counts.get(date) ?? 0,
    });
    return NextResponse.json({ breakdown });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not price booking." },
      { status: 400 }
    );
  }
}
