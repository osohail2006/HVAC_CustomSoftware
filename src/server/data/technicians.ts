import "server-only";
import { UserError } from "@/server/errors";
import { nextId, read, transaction } from "@/server/store";
import type { Technician } from "@/types";

export const listTechnicians = async () => (await read()).technicians;

export const createTechnician = (input: Omit<Technician, "id" | "active">) =>
  transaction((db) => {
    db.technicians.push({ id: nextId(db, "T"), ...input, active: true });
  });
export const setTechnicianActive = (id: string, active: boolean) =>
  transaction((db) => {
    const technician = db.technicians.find((t) => t.id === id);
    if (!technician) throw new UserError("This technician no longer exists.");
    technician.active = active;
  });
