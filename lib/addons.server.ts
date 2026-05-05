import "server-only";
import { createClient } from "@/lib/supabase/server";
import { ADD_ONS } from "./addons";
import type { AddOn } from "./types";

interface AddOnRow {
  id: string;
  name: string;
  description: string;
  price: number | string;
  per_day: boolean;
  display_order: number;
}

const ADD_ON_COLUMNS = "id, name, description, price, per_day, display_order";

function rowToAddOn(r: AddOnRow): AddOn {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    price: Number(r.price),
    perDay: r.per_day,
  };
}

/**
 * Fetch all add-ons from Supabase. Falls back to the in-code constants
 * when the table is missing/empty/errors so the app never breaks.
 */
export async function getAddOns(): Promise<AddOn[]> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("add_ons")
      .select(ADD_ON_COLUMNS)
      .order("display_order", { ascending: true });
    if (error || !data || data.length === 0) {
      if (error) console.warn("[addons] fallback to constants:", error.message);
      return ADD_ONS;
    }
    return (data as AddOnRow[]).map(rowToAddOn);
  } catch (e) {
    console.warn(
      "[addons] fallback after exception:",
      e instanceof Error ? e.message : e
    );
    return ADD_ONS;
  }
}

export async function getAddOn(id: string): Promise<AddOn | undefined> {
  const all = await getAddOns();
  return all.find((a) => a.id === id);
}
