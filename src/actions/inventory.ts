"use server";
import { run } from "@/server/action";
import { adjustStock, createEquipment, updateEquipment } from "@/server/data/equipment";
import { UserError } from "@/server/errors";
import { number, text } from "@/server/form";
import type { FormState } from "@/types";

export async function saveEquipment(_: FormState, fd: FormData): Promise<FormState> {
  return run("manage", async () => {
    const id = text(fd, "id", "ID", { required: false });
    const input = {
      name: text(fd, "name", "Equipment name"),
      serial: text(fd, "serial", "Serial number", { max: 80 }),
      buyPrice: number(fd, "buyPrice", "Buy price"),
      sellPrice: number(fd, "sellPrice", "Sell price"),
    };
    if (id) await updateEquipment(id, input);
    else await createEquipment({ ...input, quantity: number(fd, "quantity", "Quantity", { max: 99999, integer: true }) });
    return "/inventory";
  });
}
export async function changeStock(_: FormState, fd: FormData): Promise<FormState> {
  return run("manage", async () => {
    const units = number(fd, "units", "Units", { min: -99999, max: 99999, integer: true });
    if (!units) throw new UserError("Enter how many units to add or remove.");
    await adjustStock(text(fd, "id", "Item"), units, number(fd, "buyPrice", "Price paid"));
    return "/inventory";
  });
}
