import "server-only";
import { UserError } from "@/server/errors";
import { nextId, read, transaction, type Db } from "@/server/store";
import type { Job, JobPart, JobStatus } from "@/types";

export const listJobs = async () => (await read()).jobs;
export const getJob = async (id: string) => (await read()).jobs.find((j) => j.id === id) ?? null;

export type JobInput = Omit<Job, "id">;

function check(db: Db, input: JobInput, previous?: Job): JobInput {
  if (!db.customers.some((c) => c.id === input.customerId)) throw new UserError("Choose a customer.");
  const technician = db.technicians.find((t) => t.id === input.technicianId);
  if (!technician || (!technician.active && previous?.technicianId !== technician.id)) throw new UserError("Choose an active technician.");
  const merged = new Map<string, number>();
  for (const p of input.parts) merged.set(p.equipmentId, (merged.get(p.equipmentId) ?? 0) + p.quantity);
  const parts: JobPart[] = Array.from(merged, ([equipmentId, quantity]) => {
    const item = db.equipment.find((e) => e.id === equipmentId);
    if (!item) throw new UserError("Choose equipment from the stock list.");
    if (quantity > item.quantity) throw new UserError(`Only ${item.quantity} × ${item.name} in stock.`);
    return { equipmentId, quantity };
  });
  return { ...input, parts };
}
const assertNotInvoiced = (db: Db, id: string) => {
  const invoice = db.invoices.find((i) => i.jobId === id && !i.cancelled);
  if (invoice) throw new UserError(`This job is already on invoice ${invoice.id}. Cancel that invoice first.`);
};
/** Keeps the linked appointment in step with the job. */
function syncAppointment(db: Db, job: Job) {
  const appointment = db.appointments.find((a) => a.jobId === job.id);
  if (appointment && job.status !== "Scheduled") appointment.status = job.status;
}

export const createJob = (input: JobInput, appointmentId: string | null) =>
  transaction((db) => {
    const appointment = appointmentId ? db.appointments.find((a) => a.id === appointmentId) : undefined;
    if (appointment?.jobId) throw new UserError(`Appointment ${appointment.id} already has job ${appointment.jobId}.`);
    const job: Job = { id: nextId(db, "J"), ...check(db, input) };
    db.jobs.push(job);
    if (appointment) appointment.jobId = job.id;
    syncAppointment(db, job);
    return job;
  });
export const updateJob = (id: string, input: JobInput) =>
  transaction((db) => {
    const job = db.jobs.find((j) => j.id === id);
    if (!job) throw new UserError("This job no longer exists.");
    assertNotInvoiced(db, id);
    Object.assign(job, check(db, input, job));
    syncAppointment(db, job);
  });
export const setJobStatus = (id: string, status: JobStatus) =>
  transaction((db) => {
    const job = db.jobs.find((j) => j.id === id);
    if (!job) throw new UserError("This job no longer exists.");
    if (status === "Cancelled") assertNotInvoiced(db, id);
    job.status = status;
    syncAppointment(db, job);
  });
