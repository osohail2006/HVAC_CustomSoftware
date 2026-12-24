"use server";
import { run } from "@/server/action";
import { createTechnician, setTechnicianActive } from "@/server/data/technicians";
import { UserError } from "@/server/errors";
import { text } from "@/server/form";
import { SERVICE_TYPES, type FormState } from "@/types";

export async function addTechnician(_: FormState, fd: FormData): Promise<FormState> {
  return run("manage", async () => {
    const services = SERVICE_TYPES.filter((s) => fd.getAll("services").includes(s));
    if (!services.length) throw new UserError("Tick at least one service.");
    await createTechnician({ name: text(fd, "name", "Name"), phone: text(fd, "phone", "Phone", { required: false, max: 40 }), services });
  });
}
export async function toggleTechnician(_: FormState, fd: FormData): Promise<FormState> {
  return run("manage", () => setTechnicianActive(text(fd, "id", "Technician"), fd.get("active") === "yes"));
}
