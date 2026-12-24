import { addDays, addMonths, daysBetween, isDate, monthStart } from "@/lib/dates";

export const RANGES = { today: "Today", "7d": "7 days", "30d": "30 days", month: "This month" } as const;
export type Range = { key: keyof typeof RANGES | "custom"; from: string; to: string; prevFrom: string; prevTo: string };

/** Turns ?range= / ?from=&to= into a period plus the period to compare it with. */
export function resolveRange(params: { range?: string; from?: string; to?: string }, today: string): Range {
  const { from, to } = params;
  if (from && to && isDate(from) && isDate(to) && from <= to) return rolling("custom", from, to);
  if (params.range === "today") return rolling("today", today, today);
  if (params.range === "7d") return rolling("7d", addDays(today, -6), today);
  if (params.range === "30d") return rolling("30d", addDays(today, -29), today);
  const start = monthStart(today);
  return { key: "month", from: start, to: today, prevFrom: addMonths(start, -1), prevTo: addMonths(today, -1) };
}
function rolling(key: Range["key"], from: string, to: string): Range {
  const prevTo = addDays(from, -1);
  return { key, from, to, prevFrom: addDays(prevTo, -daysBetween(from, to)), prevTo };
}
