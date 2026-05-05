import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  makeToken,
} from "@/lib/auth";
import {
  createUser,
  findUserByEmail,
  toPublic,
  validateSignup,
} from "@/lib/users";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const errors = validateSignup(body);
  if (errors.length) {
    return NextResponse.json({ error: errors.join(" ") }, { status: 400 });
  }

  if (findUserByEmail(body.email!)) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const user = createUser({
    name: body.name!,
    email: body.email!,
    phone: body.phone,
    password: body.password!,
  });

  const token = makeToken(user.id, user.email);
  const res = NextResponse.json(
    { user: toPublic(user) },
    { status: 201 }
  );
  res.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  });

  console.log(`[Majlis] NEW USER ${user.email}`);
  return res;
}
