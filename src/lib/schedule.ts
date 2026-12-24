import type { Appointment } from "@/types";
import { addMinutes } from "@/lib/dates";

export type Slot = Pick<Appointment, "id" | "technicianId" | "start" | "minutes">;

/** The booking that clashes with this time for a technician, if any. */
export function findClash(slots: Slot[], technicianId: string, start: string, minutes: number, ignoreId?: string) {
  const end = addMinutes(start, minutes);
  return slots.find((s) => s.technicianId === technicianId && s.id !== ignoreId && s.start < end && addMinutes(s.start, s.minutes) > start);
}
export const holdsSlot = (a: Appointment) => a.status !== "Cancelled" && a.status !== "Completed";
