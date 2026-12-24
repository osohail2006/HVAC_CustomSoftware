import "server-only";
import { listCustomers } from "@/server/data/customers";
import { listEquipment } from "@/server/data/equipment";
import { listTechnicians } from "@/server/data/technicians";

/** Dropdown choices for JobForm, without prices or contact details. */
export async function jobFormOptions(currentTechnicianId?: string) {
  const [customers, technicians, equipment] = await Promise.all([listCustomers(), listTechnicians(), listEquipment()]);
  return {
    customers: customers.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)),
    technicians: technicians.filter((t) => t.active || t.id === currentTechnicianId).map(({ id, name }) => ({ id, name })),
    stock: equipment.map(({ id, name, quantity }) => ({ id, name, quantity })),
  };
}
