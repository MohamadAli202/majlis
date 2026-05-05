export function todayIso(): string {
  const d = new Date();
  return formatIso(d);
}

export function formatIso(d: Date): string {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${yr}-${mo}-${da}`;
}

export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function isWeekend(iso: string): boolean {
  const d = parseIso(iso);
  const day = d.getDay();
  // Kuwait weekend: Friday (5) and Saturday (6)
  return day === 5 || day === 6;
}

export function daysBetween(startIso: string, endIso: string): string[] {
  const start = parseIso(startIso);
  const end = parseIso(endIso);
  const out: string[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    out.push(formatIso(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

export function nDaysFromToday(n: number): string[] {
  const out: string[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    out.push(formatIso(d));
  }
  return out;
}

export function formatDateLong(iso: string): string {
  const d = parseIso(iso);
  return d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateShort(iso: string): string {
  const d = parseIso(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export function formatDateRange(startIso: string, endIso: string): string {
  if (startIso === endIso) return formatDateLong(startIso);
  const start = parseIso(startIso);
  const end = parseIso(endIso);
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const startStr = start.toLocaleDateString("en-GB", {
    day: "numeric",
    month: sameMonth ? undefined : "short",
    year: sameYear ? undefined : "numeric",
  });
  const endStr = end.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${startStr} – ${endStr}`;
}

export function compareIso(a: string, b: string): number {
  return a.localeCompare(b);
}
