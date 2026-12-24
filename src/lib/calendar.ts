import type { Appointment } from "@/types";
import { addMinutes } from "@/lib/dates";

/**
 * Opens Google Calendar with the event filled in; needs no API keys.
 * Automatic two-way sync (Google OAuth + Calendar API) would hook into server/data/appointments.ts.
 */
export function googleCalendarUrl(a: Appointment, customer: { name: string; phone: string; address: string }, technician: string) {
  const stamp = (dt: string) => `${dt.replace(/[-:]/g, "")}00`;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: "TEMPLATE",
    text: `${a.service} – ${customer.name}`,
    dates: `${stamp(a.start)}/${stamp(addMinutes(a.start, a.minutes))}`,
    location: customer.address,
    details: [`Technician: ${technician}`, `Phone: ${customer.phone}`, `Ref: ${a.id}`, a.notes].filter(Boolean).join("\n"),
  })}`;
}
