import { createClient } from "@/lib/supabase/server";
import { newBookingReference, newPaymentReference } from "./ids";
import { daysBetween } from "./dates";
import type {
  Booking,
  BookingStatus,
  SlotOverride,
  TimeSlot,
} from "./types";

// ─── Row mappers ──────────────────────────────────────────────────────────

interface BookingRow {
  id: string;
  reference: string;
  user_id: string | null;
  name: string;
  phone: string;
  email: string | null;
  venue_id: string;
  venue_name: string;
  venue_type: Booking["venueType"];
  date_start: string;
  date_end: string;
  time_slot: TimeSlot;
  guests: number | null;
  add_ons: string[];
  notes: string | null;
  base_price: number | string;
  add_ons_price: number | string;
  price: number | string;
  status: BookingStatus;
  created_at: string;
}

function rowToBooking(r: BookingRow): Booking {
  return {
    id: r.id,
    reference: r.reference,
    userId: r.user_id ?? undefined,
    name: r.name,
    phone: r.phone,
    email: r.email ?? undefined,
    venueId: r.venue_id,
    venueName: r.venue_name,
    venueType: r.venue_type,
    dateStart: r.date_start,
    dateEnd: r.date_end,
    timeSlot: r.time_slot,
    guests: r.guests ?? undefined,
    addOns: r.add_ons ?? [],
    notes: r.notes ?? undefined,
    basePrice: Number(r.base_price),
    addOnsPrice: Number(r.add_ons_price),
    price: Number(r.price),
    status: r.status,
    createdAt: r.created_at,
  };
}

const BOOKING_COLUMNS =
  "id, reference, user_id, name, phone, email, venue_id, venue_name, venue_type, date_start, date_end, time_slot, guests, add_ons, notes, base_price, add_ons_price, price, status, created_at";

// ─── Bookings ─────────────────────────────────────────────────────────────

export async function listBookings(): Promise<Booking[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .order("date_start", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[store] listBookings:", error.message);
    return [];
  }
  return (data as BookingRow[]).map(rowToBooking);
}

export async function getBooking(id: string): Promise<Booking | undefined> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("[store] getBooking:", error.message);
    return undefined;
  }
  return data ? rowToBooking(data as BookingRow) : undefined;
}

export async function getBookingByReference(
  ref: string
): Promise<Booking | undefined> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("reference", ref)
    .maybeSingle();
  if (error) {
    console.error("[store] getBookingByReference:", error.message);
    return undefined;
  }
  return data ? rowToBooking(data as BookingRow) : undefined;
}

export async function bookingsForDate(date: string): Promise<Booking[]> {
  const supabase = createClient();
  // Any booking whose range covers `date` and isn't cancelled.
  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .neq("status", "cancelled")
    .lte("date_start", date)
    .gte("date_end", date);
  if (error) {
    console.error("[store] bookingsForDate:", error.message);
    return [];
  }
  return (data as BookingRow[]).map(rowToBooking);
}

export async function bookingsForVenueOnDate(
  venueId: string,
  date: string
): Promise<Booking[]> {
  const all = await bookingsForDate(date);
  return all.filter((b) => b.venueId === venueId);
}

export async function bookingsForUser(userId: string): Promise<Booking[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(BOOKING_COLUMNS)
    .eq("user_id", userId)
    .order("date_start", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[store] bookingsForUser:", error.message);
    return [];
  }
  return (data as BookingRow[]).map(rowToBooking);
}

export async function isVenueAvailable(
  venueId: string,
  dateStart: string,
  dateEnd: string,
  timeSlot: TimeSlot
): Promise<boolean> {
  const days = daysBetween(dateStart, dateEnd);
  const overrides = await listSlotOverrides();

  for (const d of days) {
    if (
      overrides.some(
        (o) => o.venueId === venueId && o.date === d && !o.isAvailable
      )
    ) {
      return false;
    }
    const venueBookings = await bookingsForVenueOnDate(venueId, d);
    for (const b of venueBookings) {
      if (timeSlot === "full-day" || b.timeSlot === "full-day") return false;
      if (b.timeSlot === timeSlot) return false;
    }
  }
  return true;
}

/** Build a booking row payload (without persisting). */
export function newBookingFrom(input: {
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  venueId: string;
  venueName: string;
  venueType: Booking["venueType"];
  dateStart: string;
  dateEnd: string;
  timeSlot: TimeSlot;
  guests?: number;
  addOns: string[];
  notes?: string;
  basePrice: number;
  addOnsPrice: number;
  price: number;
}): Omit<Booking, "id" | "createdAt"> & { reference: string } {
  return {
    reference: newBookingReference(),
    userId: input.userId,
    name: input.name,
    phone: input.phone,
    email: input.email,
    venueId: input.venueId,
    venueName: input.venueName,
    venueType: input.venueType,
    dateStart: input.dateStart,
    dateEnd: input.dateEnd,
    timeSlot: input.timeSlot,
    guests: input.guests,
    addOns: input.addOns,
    notes: input.notes,
    basePrice: input.basePrice,
    addOnsPrice: input.addOnsPrice,
    price: input.price,
    status: "confirmed",
  };
}

export async function addBooking(
  draft: Omit<Booking, "id" | "createdAt">
): Promise<Booking | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      reference: draft.reference,
      user_id: draft.userId ?? null,
      name: draft.name,
      phone: draft.phone,
      email: draft.email ?? null,
      venue_id: draft.venueId,
      venue_name: draft.venueName,
      venue_type: draft.venueType,
      date_start: draft.dateStart,
      date_end: draft.dateEnd,
      time_slot: draft.timeSlot,
      guests: draft.guests ?? null,
      add_ons: draft.addOns,
      notes: draft.notes ?? null,
      base_price: draft.basePrice,
      add_ons_price: draft.addOnsPrice,
      price: draft.price,
      status: draft.status,
    })
    .select(BOOKING_COLUMNS)
    .single();

  if (error) {
    console.error("[store] addBooking:", error.message);
    return null;
  }
  return rowToBooking(data as BookingRow);
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<Booking | undefined> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .update({ status })
    .eq("id", id)
    .select(BOOKING_COLUMNS)
    .maybeSingle();
  if (error) {
    console.error("[store] updateBookingStatus:", error.message);
    return undefined;
  }
  return data ? rowToBooking(data as BookingRow) : undefined;
}

// ─── Slot overrides ───────────────────────────────────────────────────────

interface SlotRow {
  venue_id: string;
  date: string;
  is_available: boolean;
}

function rowToSlot(r: SlotRow): SlotOverride {
  return { venueId: r.venue_id, date: r.date, isAvailable: r.is_available };
}

export async function listSlotOverrides(): Promise<SlotOverride[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("slot_overrides")
    .select("venue_id, date, is_available");
  if (error) {
    console.error("[store] listSlotOverrides:", error.message);
    return [];
  }
  return (data as SlotRow[]).map(rowToSlot);
}

export async function getSlotOverride(
  venueId: string,
  date: string
): Promise<SlotOverride | undefined> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("slot_overrides")
    .select("venue_id, date, is_available")
    .eq("venue_id", venueId)
    .eq("date", date)
    .maybeSingle();
  if (error) {
    console.error("[store] getSlotOverride:", error.message);
    return undefined;
  }
  return data ? rowToSlot(data as SlotRow) : undefined;
}

export async function setSlotAvailable(
  venueId: string,
  date: string,
  isAvailable: boolean
): Promise<SlotOverride[]> {
  const supabase = createClient();
  if (isAvailable) {
    // "available" means no override — remove any existing closure.
    const { error } = await supabase
      .from("slot_overrides")
      .delete()
      .eq("venue_id", venueId)
      .eq("date", date);
    if (error) console.error("[store] setSlotAvailable delete:", error.message);
  } else {
    const { error } = await supabase
      .from("slot_overrides")
      .upsert({ venue_id: venueId, date, is_available: false });
    if (error) console.error("[store] setSlotAvailable upsert:", error.message);
  }
  return listSlotOverrides();
}

export { newPaymentReference };
