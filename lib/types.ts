export type VenueType = "wedding" | "conference" | "meeting" | "training";

export type TimeSlot = "morning" | "afternoon" | "evening" | "full-day";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface Venue {
  id: string;
  name: string;
  type: VenueType;
  basePrice: number;
  capacity: number;
  description: string;
  highlights: string[];
  /** Decorative SVG-pattern key (used by VenueArtwork). */
  image: string;
  /** Real photo gallery — first photo is the card cover. */
  gallery: string[];
  supportsTimeSlots: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  perDay: boolean;
}

export interface Booking {
  id: string;
  reference: string;
  /** Owning customer account, if booked while signed in. */
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  venueId: string;
  venueName: string;
  venueType: VenueType;
  dateStart: string;
  dateEnd: string;
  timeSlot: TimeSlot;
  guests?: number;
  addOns: string[];
  notes?: string;
  basePrice: number;
  addOnsPrice: number;
  price: number;
  status: BookingStatus;
  createdAt: string;
}

export interface BookingInput {
  name: string;
  phone: string;
  email?: string;
  venueId: string;
  dateStart: string;
  dateEnd: string;
  timeSlot: TimeSlot;
  guests?: number;
  addOns: string[];
  notes?: string;
}

export interface SlotOverride {
  venueId: string;
  date: string;
  isAvailable: boolean;
}

export interface PriceBreakdownDay {
  date: string;
  base: number;
  weekendUplift: number;
  demandUplift: number;
  total: number;
  isWeekend: boolean;
  isHighDemand: boolean;
}

export interface PriceBreakdown {
  venueId: string;
  venueName: string;
  dateStart: string;
  dateEnd: string;
  timeSlot: TimeSlot;
  days: PriceBreakdownDay[];
  daysSubtotal: number;
  timeSlotMultiplier: number;
  venueSubtotal: number;
  addOns: { id: string; name: string; price: number }[];
  addOnsSubtotal: number;
  total: number;
}
