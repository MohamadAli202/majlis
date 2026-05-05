import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const supabase = createClient();
  await supabase.auth.signOut();
  console.log(`[Majlis] LOGOUT`);
  return NextResponse.json({ ok: true });
}
