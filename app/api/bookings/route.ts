import { NextResponse } from "next/server";
import {
  addBooking,
  bookingsForDate,
  isVenueAvailable,
  listBookings,
  newBookingFrom,
} from "@/lib/store";
import { calculatePriceSync } from "@/lib/pricing";
import { getVenue } from "@/lib/venues.server";
import { getSession } from "@/lib/auth";
import { daysBetween } from "@/lib/dates";
import type { BookingInput, TimeSlot } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ bookings: await listBookings() });
}

export async function POST(req: Request) {
  let body: BookingInput;
  try {
    body = (await req.json()) as BookingInput;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors = validate(body);
  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  }

  const venue = await getVenue(body.venueId);
  if (!venue) {
    return NextResponse.json({ error: "Unknown venue." }, { status: 400 });
  }

  const timeSlot: TimeSlot = venue.supportsTimeSlots
    ? body.timeSlot
    : "full-day";

  const available = await isVenueAvailable(
    venue.id,
    body.dateStart,
    body.dateEnd,
    timeSlot
  );
  if (!available) {
    return NextResponse.json(
      {
        error:
          "Selected dates are no longer available. Please pick different dates.",
      },
      { status: 409 }
    );
  }

  // Pre-fetch booking counts for every day in the range so the pricing
  // engine — which still uses a sync callback — has the data it needs.
  const days = daysBetween(body.dateStart, body.dateEnd);
  const counts = new Map<string, number>();
  await Promise.all(
    days.map(async (d) => {
      const list = await bookingsForDate(d);
      counts.set(d, list.length);
    })
  );

  const breakdown = calculatePriceSync({
    venueId: venue.id,
    dateStart: body.dateStart,
    dateEnd: body.dateEnd,
    timeSlot,
    addOns: body.addOns ?? [],
    bookingsForDateCount: (d) => counts.get(d) ?? 0,
  });

  const session = await getSession();
  const draft = newBookingFrom({
    userId: session?.userId,
    name: body.name.trim(),
    phone: body.phone.trim(),
    email: body.email?.trim() || undefined,
    venueId: venue.id,
    venueName: venue.name,
    venueType: venue.type,
    dateStart: body.dateStart,
    dateEnd: body.dateEnd,
    timeSlot,
    guests: body.guests,
    addOns: body.addOns ?? [],
    notes: body.notes?.trim() || undefined,
    basePrice: breakdown.venueSubtotal,
    addOnsPrice: breakdown.addOnsSubtotal,
    price: breakdown.total,
  });

  const booking = await addBooking(draft);
  if (!booking) {
    return NextResponse.json(
      { error: "Could not save your booking. Please try again." },
      { status: 500 }
    );
  }

  console.log(
    `\n[Majlis] NEW BOOKING — ${booking.name} (${booking.phone})\n` +
      `   ${booking.venueName} · ${booking.dateStart} → ${booking.dateEnd} · ${booking.timeSlot}\n` +
      `   Total: ${booking.price.toFixed(3)} KWD · Ref ${booking.reference}\n`
  );

  return NextResponse.json({ booking }, { status: 201 });
}

function validate(b: Partial<BookingInput>): string[] {
  const errors: string[] = [];
  if (!b?.name || b.name.trim().length < 2) {
    errors.push("Please provide your full name.");
  }
  if (!b?.phone || !/^[+\d\s-]{6,20}$/.test(b.phone)) {
    errors.push("Please provide a valid phone number.");
  }
  if (!b?.venueId) errors.push("Please select a venue.");
  if (!b?.dateStart || !/^\d{4}-\d{2}-\d{2}$/.test(b.dateStart)) {
    errors.push("Invalid start date.");
  }
  if (!b?.dateEnd || !/^\d{4}-\d{2}-\d{2}$/.test(b.dateEnd)) {
    errors.push("Invalid end date.");
  }
  if (b?.dateStart && b?.dateEnd && b.dateEnd < b.dateStart) {
    errors.push("End date must be on or after start date.");
  }
  if (
    b?.email &&
    b.email.trim().length > 0 &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())
  ) {
    errors.push("Please provide a valid email address.");
  }
  return errors;
}
