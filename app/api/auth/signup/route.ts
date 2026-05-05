import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface Body {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

function validate(b: Body): string[] {
  const errors: string[] = [];
  if (!b.name || b.name.trim().length < 2) {
    errors.push("Please provide your full name.");
  }
  if (!b.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim())) {
    errors.push("Please provide a valid email address.");
  }
  if (!b.password || b.password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  }
  if (b.phone && !/^[+\d\s-]{6,20}$/.test(b.phone.trim())) {
    errors.push("Please provide a valid phone number.");
  }
  return errors;
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors = validate(body);
  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  }

  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email: body.email!.trim(),
    password: body.password!,
    options: {
      data: {
        name: body.name!.trim(),
        phone: body.phone?.trim(),
      },
    },
  });

  if (error) {
    const status = error.message.toLowerCase().includes("already") ? 409 : 400;
    return NextResponse.json({ error: error.message }, { status });
  }

  console.log(`[Majlis] NEW USER ${data.user?.email}`);
  return NextResponse.json(
    {
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email,
            name: body.name,
            phone: body.phone,
          }
        : null,
      // If email confirmations are enabled, the session will be null until the
      // user confirms via the email link. We surface that to the client so it
      // can show a "check your inbox" message instead of pretending we're in.
      session: data.session ? { authenticated: true } : null,
    },
    { status: 201 }
  );
}
