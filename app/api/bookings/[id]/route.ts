import { NextResponse } from "next/server";
import { getBooking, updateBookingStatus } from "@/lib/store";
import type { BookingStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED: BookingStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const booking = await getBooking(params.id);
  if (!booking) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json({ booking });
}

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  let body: { status?: BookingStatus };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.status || !ALLOWED.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }
  const updated = await updateBookingStatus(params.id, body.status);
  if (!updated) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  console.log(
    `[Majlis] BOOKING ${body.status.toUpperCase()} — ${updated.reference} (${updated.name})`
  );

  return NextResponse.json({ booking: updated });
}
