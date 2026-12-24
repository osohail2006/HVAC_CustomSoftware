"use server";
import { run } from "@/server/action";
import { createJob, setJobStatus, updateJob } from "@/server/data/jobs";
import { checkNumber, date, list, number, oneOf, text } from "@/server/form";
import { JOB_STATUSES, SERVICE_TYPES, type FormState } from "@/types";

export async function saveJob(_: FormState, fd: FormData): Promise<FormState> {
  return run("records", async () => {
    const id = text(fd, "id", "ID", { required: false });
    const input = {
      customerId: text(fd, "customerId", "Customer"),
      technicianId: text(fd, "technicianId", "Technician"),
      service: text(fd, "service", "Service"),
      type: oneOf(fd, "type", "Service type", SERVICE_TYPES),
      date: date(fd, "date", "Date"),
      status: oneOf(fd, "status", "Status", JOB_STATUSES),
      charge: number(fd, "charge", "Service charge"),
      parts: list(fd, "parts").map((p) => ({ equipmentId: String(p.equipmentId), quantity: checkNumber(p.quantity, "Quantity", { min: 1, max: 9999, integer: true }) })),
      notes: text(fd, "notes", "Notes", { required: false, max: 2000 }),
    };
    if (id) {
      await updateJob(id, input);
      return `/jobs/${id}`;
    }
    const job = await createJob(input, text(fd, "appointmentId", "Appointment", { required: false }) || null);
    return `/jobs/${job.id}`;
  });
}
export async function changeJobStatus(_: FormState, fd: FormData): Promise<FormState> {
  return run("records", () => setJobStatus(text(fd, "id", "Job"), oneOf(fd, "status", "Status", JOB_STATUSES)));
}
