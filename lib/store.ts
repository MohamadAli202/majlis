import { newBookingId, newBookingReference, newPaymentReference } from "./ids";
import { daysBetween, nDaysFromToday, todayIso } from "./dates";
import type {
  Booking,
  BookingStatus,
  SlotOverride,
  TimeSlot,
} from "./types";
import { calculatePriceSync } from "./pricing";

interface Store {
  bookings: Booking[];
  slotOverrides: SlotOverride[];
}

declare global {
  // eslint-disable-next-line no-var
  var __MAJLIS_STORE__: Store | undefined;
}

function createStore(): Store {
  return {
    bookings: seedBookings(),
    slotOverrides: [],
  };
}

function getStore(): Store {
  if (!globalThis.__MAJLIS_STORE__) {
    globalThis.__MAJLIS_STORE__ = createStore();
  }
  return globalThis.__MAJLIS_STORE__;
}

export function listBookings(): Booking[] {
  return [...getStore().bookings].sort((a, b) =>
    `${b.dateStart}T${b.createdAt}`.localeCompare(
      `${a.dateStart}T${a.createdAt}`
    )
  );
}

export function getBooking(id: string): Booking | undefined {
  return getStore().bookings.find((b) => b.id === id);
}

export function getBookingByReference(ref: string): Booking | undefined {
  return getStore().bookings.find((b) => b.reference === ref);
}

export function bookingsForDate(date: string): Booking[] {
  return getStore().bookings.filter(
    (b) => b.status !== "cancelled" && b.dateStart <= date && date <= b.dateEnd
  );
}

export function bookingsForVenueOnDate(
  venueId: string,
  date: string
): Booking[] {
  return bookingsForDate(date).filter((b) => b.venueId === venueId);
}

export function isVenueAvailable(
  venueId: string,
  dateStart: string,
  dateEnd: string,
  timeSlot: TimeSlot
): boolean {
  const days = daysBetween(dateStart, dateEnd);
  for (const d of days) {
    const override = getStore().slotOverrides.find(
      (s) => s.venueId === venueId && s.date === d
    );
    if (override && !override.isAvailable) return false;

    const existing = bookingsForVenueOnDate(venueId, d);
    for (const b of existing) {
      if (timeSlot === "full-day" || b.timeSlot === "full-day") return false;
      if (b.timeSlot === timeSlot) return false;
    }
  }
  return true;
}

export function addBooking(b: Booking): void {
  getStore().bookings.push(b);
}

export function updateBookingStatus(
  id: string,
  status: BookingStatus
): Booking | undefined {
  const store = getStore();
  const idx = store.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return undefined;
  store.bookings[idx] = { ...store.bookings[idx], status };
  return store.bookings[idx];
}

export function listSlotOverrides(): SlotOverride[] {
  return [...getStore().slotOverrides];
}

export function getSlotOverride(
  venueId: string,
  date: string
): SlotOverride | undefined {
  return getStore().slotOverrides.find(
    (s) => s.venueId === venueId && s.date === date
  );
}

export function setSlotAvailable(
  venueId: string,
  date: string,
  isAvailable: boolean
): SlotOverride[] {
  const store = getStore();
  const idx = store.slotOverrides.findIndex(
    (s) => s.venueId === venueId && s.date === date
  );
  if (idx >= 0) {
    if (isAvailable) {
      store.slotOverrides.splice(idx, 1);
    } else {
      store.slotOverrides[idx] = { venueId, date, isAvailable: false };
    }
  } else if (!isAvailable) {
    store.slotOverrides.push({ venueId, date, isAvailable: false });
  }
  return [...store.slotOverrides];
}

function seedBookings(): Booking[] {
  const dates = nDaysFromToday(30);
  const today = todayIso();

  const seeds: Array<{
    name: string;
    phone: string;
    venueId: string;
    venueName: string;
    venueType: Booking["venueType"];
    dateStart: string;
    dateEnd: string;
    timeSlot: TimeSlot;
    addOns: string[];
    status: BookingStatus;
    notes?: string;
    guests?: number;
  }> = [
    {
      name: "Aisha & Yousef",
      phone: "+96599887766",
      venueId: "al-murjan-grand",
      venueName: "Al Murjan Grand Hall",
      venueType: "wedding",
      dateStart: dates[3],
      dateEnd: dates[5],
      timeSlot: "full-day",
      addOns: ["catering", "decoration", "av-setup", "event-manager", "valet"],
      status: "confirmed",
      guests: 650,
      notes: "Three-day celebration: henna, ceremony, walima.",
    },
    {
      name: "Knet Innovation Summit",
      phone: "+96522500900",
      venueId: "pearl-conference-centre",
      venueName: "Pearl Conference Centre",
      venueType: "conference",
      dateStart: dates[1],
      dateEnd: dates[1],
      timeSlot: "full-day",
      addOns: ["av-setup", "catering"],
      status: "confirmed",
      guests: 480,
    },
    {
      name: "Boursa Kuwait Off-site",
      phone: "+96522991100",
      venueId: "diwaniya-boardroom",
      venueName: "Diwaniya Boardroom",
      venueType: "meeting",
      dateStart: today,
      dateEnd: today,
      timeSlot: "morning",
      addOns: [],
      status: "confirmed",
      guests: 14,
    },
    {
      name: "GUST Faculty Workshop",
      phone: "+96566554433",
      venueId: "knowledge-lab-a",
      venueName: "Knowledge Lab A",
      venueType: "training",
      dateStart: today,
      dateEnd: dates[1],
      timeSlot: "full-day",
      addOns: ["catering"],
      status: "pending",
      guests: 32,
    },
    {
      name: "Layla & Faisal",
      phone: "+96599223344",
      venueId: "al-yasmin-pavilion",
      venueName: "Al Yasmin Wedding Pavilion",
      venueType: "wedding",
      dateStart: dates[10],
      dateEnd: dates[10],
      timeSlot: "full-day",
      addOns: ["decoration", "photography"],
      status: "confirmed",
      guests: 280,
    },
    {
      name: "Zain Telecom Town Hall",
      phone: "+96522880022",
      venueId: "al-salam-auditorium",
      venueName: "Al Salam Auditorium",
      venueType: "conference",
      dateStart: dates[7],
      dateEnd: dates[7],
      timeSlot: "afternoon",
      addOns: ["av-setup"],
      status: "pending",
      guests: 220,
    },
  ];

  return seeds.map((s) => {
    const breakdown = calculatePriceSync({
      venueId: s.venueId,
      dateStart: s.dateStart,
      dateEnd: s.dateEnd,
      timeSlot: s.timeSlot,
      addOns: s.addOns,
      bookingsForDateCount: () => 0,
    });
    return {
      id: newBookingId(),
      reference: newBookingReference(),
      name: s.name,
      phone: s.phone,
      venueId: s.venueId,
      venueName: s.venueName,
      venueType: s.venueType,
      dateStart: s.dateStart,
      dateEnd: s.dateEnd,
      timeSlot: s.timeSlot,
      guests: s.guests,
      addOns: s.addOns,
      notes: s.notes,
      basePrice: breakdown.venueSubtotal,
      addOnsPrice: breakdown.addOnsSubtotal,
      price: breakdown.total,
      status: s.status,
      createdAt: new Date().toISOString(),
    };
  });
}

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
}): Booking {
  return {
    id: newBookingId(),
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
    createdAt: new Date().toISOString(),
  };
}

export function bookingsForUser(userId: string): Booking[] {
  return getStore()
    .bookings.filter((b) => b.userId === userId)
    .sort((a, b) =>
      `${b.dateStart}T${b.createdAt}`.localeCompare(
        `${a.dateStart}T${a.createdAt}`
      )
    );
}

export { newPaymentReference };
