import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { findUserById, type PublicUser, toPublic } from "./users";

export const SESSION_COOKIE = "majlis_session";

const SECRET =
  process.env.MAJLIS_SESSION_SECRET ||
  "majlis-dev-secret-change-me-in-production";

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
export const SESSION_TTL_SECONDS = Math.floor(SESSION_TTL_MS / 1000);

export interface Session {
  userId: string;
  email: string;
  iat: number;
}

function sign(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("hex");
}

function toBase64Url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/=+$/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function fromBase64Url(value: string): Buffer {
  const padded = value
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(value.length + ((4 - (value.length % 4)) % 4), "=");
  return Buffer.from(padded, "base64");
}

export function makeToken(userId: string, email: string): string {
  const payload = toBase64Url(
    Buffer.from(JSON.stringify({ userId, email, iat: Date.now() }), "utf8")
  );
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined): Session | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = Buffer.from(sign(payload), "hex");
  const got = Buffer.from(sig, "hex");
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) {
    return null;
  }

  try {
    const data = JSON.parse(fromBase64Url(payload).toString("utf8")) as Session;
    if (Date.now() - data.iat > SESSION_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}

export function getSession(): Session | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifyToken(token);
}

export function getSessionUser(): PublicUser | null {
  const session = getSession();
  if (!session) return null;
  const user = findUserById(session.userId);
  if (!user) return null;
  return toPublic(user);
}
