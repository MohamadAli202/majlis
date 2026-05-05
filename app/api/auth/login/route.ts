import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (!body.email || !body.password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: body.email,
    password: body.password,
  });
  if (error || !data.user) {
    return NextResponse.json(
      { error: error?.message || "Invalid email or password." },
      { status: 401 }
    );
  }

  // Pull display name from profile (created by signup trigger).
  const { data: profile } = await supabase
    .from("profiles")
    .select("name, phone")
    .eq("id", data.user.id)
    .maybeSingle();

  console.log(`[Majlis] LOGIN ${data.user.email}`);
  return NextResponse.json({
    user: {
      id: data.user.id,
      email: data.user.email,
      name: profile?.name || data.user.user_metadata?.name || "",
      phone: profile?.phone ?? data.user.user_metadata?.phone ?? null,
    },
  });
}
