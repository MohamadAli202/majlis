import { ADD_ONS, getAddOnSync } from "./addons";
import { daysBetween, isWeekend } from "./dates";
import { getVenueSync } from "./venues";
import type { PriceBreakdown, TimeSlot } from "./types";

export const WEEKEND_UPLIFT = 0.25;
export const HIGH_DEMAND_THRESHOLD = 3;
export const HIGH_DEMAND_UPLIFT = 0.15;

export const TIMESLOT_MULTIPLIER: Record<TimeSlot, number> = {
  morning: 0.45,
  afternoon: 0.45,
  evening: 0.55,
  "full-day": 1.0,
};

export const TIMESLOT_LABELS: Record<TimeSlot, string> = {
  morning: "Morning (8:00 AM – 12:00 PM)",
  afternoon: "Afternoon (1:00 PM – 5:00 PM)",
  evening: "Evening (6:00 PM – 10:00 PM)",
  "full-day": "Full day",
};

interface CalcInput {
  venueId: string;
  dateStart: string;
  dateEnd: string;
  timeSlot: TimeSlot;
  addOns: string[];
  bookingsForDateCount: (date: string) => number;
}

export function calculatePriceSync(input: CalcInput): PriceBreakdown {
  const venue = getVenueSync(input.venueId);
  if (!venue) throw new Error(`Unknown venue: ${input.venueId}`);
  if (input.dateEnd < input.dateStart) {
    throw new Error("End date must be on or after start date.");
  }

  const days = daysBetween(input.dateStart, input.dateEnd);
  const breakdownDays = days.map((d) => {
    const base = venue.basePrice;
    const weekend = isWeekend(d);
    const demandCount = input.bookingsForDateCount(d);
    const highDemand = demandCount >= HIGH_DEMAND_THRESHOLD;

    const weekendUplift = weekend ? base * WEEKEND_UPLIFT : 0;
    const demandUplift = highDemand ? base * HIGH_DEMAND_UPLIFT : 0;

    return {
      date: d,
      base,
      weekendUplift,
      demandUplift,
      total: base + weekendUplift + demandUplift,
      isWeekend: weekend,
      isHighDemand: highDemand,
    };
  });

  const daysSubtotal = breakdownDays.reduce((s, d) => s + d.total, 0);
  const supportsTimeSlots = venue.supportsTimeSlots;
  const effectiveSlot: TimeSlot = supportsTimeSlots
    ? input.timeSlot
    : "full-day";
  const multiplier = TIMESLOT_MULTIPLIER[effectiveSlot];
  const venueSubtotal = round3(daysSubtotal * multiplier);

  const addOnLines = input.addOns
    .map((id) => {
      const a = getAddOnSync(id);
      if (!a) return null;
      const price = a.perDay ? a.price * days.length : a.price;
      return { id: a.id, name: a.name, price: round3(price) };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const addOnsSubtotal = round3(
    addOnLines.reduce((s, l) => s + l.price, 0)
  );

  return {
    venueId: venue.id,
    venueName: venue.name,
    dateStart: input.dateStart,
    dateEnd: input.dateEnd,
    timeSlot: effectiveSlot,
    days: breakdownDays.map((d) => ({
      ...d,
      base: round3(d.base),
      weekendUplift: round3(d.weekendUplift),
      demandUplift: round3(d.demandUplift),
      total: round3(d.total),
    })),
    daysSubtotal: round3(daysSubtotal),
    timeSlotMultiplier: multiplier,
    venueSubtotal,
    addOns: addOnLines,
    addOnsSubtotal,
    total: round3(venueSubtotal + addOnsSubtotal),
  };
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export const ALL_ADD_ONS = ADD_ONS;
