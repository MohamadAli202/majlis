import { NextResponse } from "next/server";
import {
  addBooking,
  bookingsForDate,
  isVenueAvailable,
  listBookings,
  newBookingFrom,
} from "@/lib/store";
import { calculatePriceSync } from "@/lib/pricing";
import { getVenue } from "@/lib/venues";
import { getSession } from "@/lib/auth";
import type { BookingInput, TimeSlot } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ bookings: listBookings() });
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

  const venue = getVenue(body.venueId);
  if (!venue) {
    return NextResponse.json({ error: "Unknown venue." }, { status: 400 });
  }

  const timeSlot: TimeSlot = venue.supportsTimeSlots
    ? body.timeSlot
    : "full-day";

  if (!isVenueAvailable(venue.id, body.dateStart, body.dateEnd, timeSlot)) {
    return NextResponse.json(
      {
        error:
          "Selected dates are no longer available. Please pick different dates.",
      },
      { status: 409 }
    );
  }

  const breakdown = calculatePriceSync({
    venueId: venue.id,
    dateStart: body.dateStart,
    dateEnd: body.dateEnd,
    timeSlot,
    addOns: body.addOns ?? [],
    bookingsForDateCount: (d) => bookingsForDate(d).length,
  });

  const session = getSession();
  const booking = newBookingFrom({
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

  addBooking(booking);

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
