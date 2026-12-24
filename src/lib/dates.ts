// Helpers for plain "YYYY-MM-DD" / "YYYY-MM-DDTHH:mm" strings. UTC is used only as neutral arithmetic,
// so results never shift with the server's or browser's time zone.
import { business } from "@/config/business";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const utc = (s: string) => new Date(`${s.length === 10 ? `${s}T00:00` : s}:00Z`);

export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: business.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export const isDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(utc(s).getTime()) && utc(s).toISOString().slice(0, 10) === s;
export const isDateTime = (s: string) => /^.{10}T([01]\d|2[0-3]):[0-5]\d$/.test(s) && isDate(s.slice(0, 10));

export const addDays = (date: string, days: number) => new Date(utc(date).getTime() + days * 86400000).toISOString().slice(0, 10);
export const addMinutes = (dt: string, minutes: number) => new Date(utc(dt).getTime() + minutes * 60000).toISOString().slice(0, 16);
export const daysBetween = (from: string, to: string) => Math.round((utc(to).getTime() - utc(from).getTime()) / 86400000);

/** Same day `n` months away, clamped to the month's last day. */
export function addMonths(date: string, n: number) {
  const [y, m, d] = date.split("-").map(Number);
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0));
  return `${last.toISOString().slice(0, 8)}${String(Math.min(d, last.getUTCDate())).padStart(2, "0")}`;
}
export const monthStart = (date: string) => `${date.slice(0, 7)}-01`;
export const monthEnd = (date: string) => addDays(addMonths(monthStart(date), 1), -1);
export const weekStart = (date: string) => addDays(date, -((utc(date).getUTCDay() + 6) % 7)); // Monday

export const formatMonth = (date: string) => `${MONTHS[+date.slice(5, 7) - 1]} ${date.slice(0, 4)}`;
export const formatDate = (date: string) => `${MONTHS[+date.slice(5, 7) - 1]} ${+date.slice(8, 10)}, ${date.slice(0, 4)}`;
export const formatDay = (date: string) => `${DAYS[utc(date).getUTCDay()]} ${MONTHS[+date.slice(5, 7) - 1]} ${+date.slice(8, 10)}`;
export const formatTime = (dt: string) => {
  const h = +dt.slice(11, 13);
  return `${h % 12 || 12}:${dt.slice(14, 16)} ${h < 12 ? "AM" : "PM"}`;
};
export const formatDateTime = (dt: string) => `${formatDate(dt)} · ${formatTime(dt)}`;
export const formatRange = (from: string, to: string) => (from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`);
