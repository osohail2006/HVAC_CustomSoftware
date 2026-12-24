"use server";
import { run } from "@/server/action";
import { createAppointment, updateAppointment } from "@/server/data/appointments";
import { dateTime, number, oneOf, text } from "@/server/form";
import { APPOINTMENT_STATUSES, SERVICE_TYPES, type FormState } from "@/types";

export async function saveAppointment(_: FormState, fd: FormData): Promise<FormState> {
  return run("records", async () => {
    const id = text(fd, "id", "ID", { required: false });
    const input = {
      customerId: text(fd, "customerId", "Customer"),
      technicianId: text(fd, "technicianId", "Technician"),
      service: text(fd, "service", "Service"),
      type: oneOf(fd, "type", "Service type", SERVICE_TYPES),
      start: dateTime(fd, "date", "time", "Start"),
      minutes: number(fd, "minutes", "Duration", { min: 15, max: 720, integer: true }),
      status: oneOf(fd, "status", "Status", APPOINTMENT_STATUSES),
      notes: text(fd, "notes", "Notes", { required: false, max: 2000 }),
    };
    if (id) await updateAppointment(id, input);
    else await createAppointment(input);
    return `/appointments?week=${input.start.slice(0, 10)}`;
  });
}
