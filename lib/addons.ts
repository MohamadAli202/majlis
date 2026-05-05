import type { AddOn } from "./types";

/**
 * Authoritative seed for the add-ons catalog. Mirrored to Supabase via
 * supabase/schema.sql. This file is client-safe (no server-only imports);
 * for live Supabase reads use `lib/addons.server.ts` instead.
 */
export const ADD_ONS: AddOn[] = [
  {
    id: "catering",
    name: "Premium Catering",
    description:
      "Mixed-platter buffet from our partner kitchen — Levantine, Khaleeji, and continental.",
    price: 250,
    perDay: true,
  },
  {
    id: "decoration",
    name: "Floral & Decoration",
    description:
      "Champagne-and-rose theme with stage florals, aisle runners, and table centrepieces.",
    price: 600,
    perDay: false,
  },
  {
    id: "av-setup",
    name: "AV & Stage Setup",
    description:
      "Line-array sound system, lighting design, and a 2-camera live-relay rig.",
    price: 350,
    perDay: false,
  },
  {
    id: "event-manager",
    name: "On-site Event Manager",
    description:
      "A senior coordinator managing run-of-show, vendors, and your VIP guests.",
    price: 200,
    perDay: true,
  },
  {
    id: "photography",
    name: "Photography & Videography",
    description:
      "Two photographers, one videographer, edited highlight reel within 14 days.",
    price: 450,
    perDay: false,
  },
  {
    id: "valet",
    name: "Valet Parking",
    description: "Six valets in Majlis livery, with covered guest drop-off.",
    price: 150,
    perDay: true,
  },
];

/** Synchronous lookup against the in-code constants. Client-safe. */
export function getAddOnSync(id: string): AddOn | undefined {
  return ADD_ONS.find((a) => a.id === id);
}
