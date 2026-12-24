import "server-only";
import { round2 } from "@/lib/billing";
import { UserError } from "@/server/errors";
import { nextId, read, transaction, type Db } from "@/server/store";
import type { Equipment } from "@/types";

export const listEquipment = async () => (await read()).equipment;
export const getEquipment = async (id: string) => (await read()).equipment.find((e) => e.id === id) ?? null;

function assertSerialFree(db: Db, serial: string, exceptId?: string) {
  if (db.equipment.some((e) => e.id !== exceptId && e.serial.toLowerCase() === serial.toLowerCase()))
    throw new UserError(`Serial number ${serial} is already in the stock list.`);
}
function find(db: Db, id: string) {
  const item = db.equipment.find((e) => e.id === id);
  if (!item) throw new UserError("This item no longer exists.");
  return item;
}

export const createEquipment = (input: Omit<Equipment, "id">) =>
  transaction((db) => {
    assertSerialFree(db, input.serial);
    db.equipment.push({ id: nextId(db, "E", 2), ...input });
  });
export const updateEquipment = (id: string, input: Omit<Equipment, "id" | "quantity">) =>
  transaction((db) => {
    const item = find(db, id);
    assertSerialFree(db, input.serial, id);
    Object.assign(item, input);
  });

/** Adds units (buy price becomes the average cost of old and new units) or, with a negative number, removes them. */
export const adjustStock = (id: string, units: number, buyPrice: number) =>
  transaction((db) => {
    const item = find(db, id);
    const quantity = item.quantity + units;
    if (quantity < 0) throw new UserError(`Only ${item.quantity} in stock, so ${-units} can't be removed.`);
    if (units > 0) item.buyPrice = round2((item.quantity * item.buyPrice + units * buyPrice) / quantity);
    item.quantity = quantity;
  });
