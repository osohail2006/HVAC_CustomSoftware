import "server-only";
import { formatTime } from "@/lib/dates";
import { findClash, holdsSlot } from "@/lib/schedule";
import { UserError } from "@/server/errors";
import { nextId, read, transaction, type Db } from "@/server/store";
import type { Appointment } from "@/types";

export const listAppointments = async () => (await read()).appointments;
export const getAppointment = async (id: string) => (await read()).appointments.find((a) => a.id === id) ?? null;

export type AppointmentInput = Omit<Appointment, "id" | "jobId">;

function check(db: Db, input: AppointmentInput, previous?: Appointment) {
  if (!db.customers.some((c) => c.id === input.customerId)) throw new UserError("Choose a customer.");
  const technician = db.technicians.find((t) => t.id === input.technicianId);
  if (!technician || (!technician.active && previous?.technicianId !== technician.id)) throw new UserError("Choose an active technician.");
  if (input.status === "Cancelled" || input.status === "Completed") return;
  const clash = findClash(db.appointments.filter(holdsSlot), input.technicianId, input.start, input.minutes, previous?.id);
  if (clash) throw new UserError(`${technician.name} is already booked at ${formatTime(clash.start)} for ${clash.minutes} minutes (${clash.id}).`);
}

export const createAppointment = (input: AppointmentInput) =>
  transaction((db) => {
    check(db, input);
    db.appointments.push({ id: nextId(db, "A"), ...input, jobId: null });
  });
export const updateAppointment = (id: string, input: AppointmentInput) =>
  transaction((db) => {
    const appointment = db.appointments.find((a) => a.id === id);
    if (!appointment) throw new UserError("This appointment no longer exists.");
    check(db, input, appointment);
    Object.assign(appointment, input);
  });
