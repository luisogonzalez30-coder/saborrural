/** Fechas en hora de Chile, sin depender del huso del servidor (Vercel corre en UTC). */
const TZ = "America/Santiago";

export function todayCL(now = new Date()): string {
  // en-CA formatea como YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days, 12));
  return t.toISOString().slice(0, 10);
}

export const isIsoDate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T12:00:00Z"));

export function isWeekend(iso: string): boolean {
  const dow = new Date(iso + "T12:00:00Z").getUTCDay();
  return dow === 0 || dow === 6;
}

export function slotsFor(iso: string, weekday: string[], weekend: string[]): string[] {
  return isWeekend(iso) ? weekend : weekday;
}
