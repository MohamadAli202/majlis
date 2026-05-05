import "server-only";
import { createClient } from "@/lib/supabase/server";
import { VENUES, VENUE_TYPE_LABELS, VENUE_TYPE_TAGLINE } from "./venues";
import type { Venue, VenueType } from "./types";

interface VenueRow {
  id: string;
  name: string;
  type: VenueType;
  base_price: number | string;
  capacity: number;
  description: string;
  highlights: string[] | null;
  image: string | null;
  gallery: string[] | null;
  supports_time_slots: boolean;
  display_order: number;
}

const VENUE_COLUMNS =
  "id, name, type, base_price, capacity, description, highlights, image, gallery, supports_time_slots, display_order";

function rowToVenue(r: VenueRow): Venue {
  return {
    id: r.id,
    name: r.name,
    type: r.type,
    basePrice: Number(r.base_price),
    capacity: r.capacity,
    description: r.description,
    highlights: r.highlights ?? [],
    image: r.image ?? "",
    gallery: r.gallery ?? [],
    supportsTimeSlots: r.supports_time_slots,
  };
}

/**
 * Fetch the full venue catalog from Supabase. Falls back to the in-code
 * constant array if the table is missing, empty, or the request fails —
 * keeping the app rendering even before the schema is applied.
 */
export async function getVenues(): Promise<Venue[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("venues")
      .select(VENUE_COLUMNS)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) {
      if (error)
        console.warn("[venues] fallback to constants:", error.message);
      return VENUES;
    }
    return (data as VenueRow[]).map(rowToVenue);
  } catch (e) {
    console.warn(
      "[venues] fallback after exception:",
      e instanceof Error ? e.message : e
    );
    return VENUES;
  }
}

export async function getVenue(id: string): Promise<Venue | undefined> {
  const venues = await getVenues();
  return venues.find((v) => v.id === id);
}

export async function venuesByType(): Promise<
  { type: VenueType; label: string; tagline: string; venues: Venue[] }[]
> {
  const venues = await getVenues();
  const types: VenueType[] = ["wedding", "conference", "meeting", "training"];
  return types.map((t) => ({
    type: t,
    label: VENUE_TYPE_LABELS[t],
    tagline: VENUE_TYPE_TAGLINE[t],
    venues: venues.filter((v) => v.type === t),
  }));
}
