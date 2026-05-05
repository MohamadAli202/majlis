import { randomBytes, randomUUID } from "crypto";

export function newBookingId(): string {
  return randomUUID();
}

export function newBookingReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  let out = "MJH-";
  for (let i = 0; i < 6; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export function newPaymentReference(): string {
  return "PAY-" + randomBytes(4).toString("hex").toUpperCase();
}
