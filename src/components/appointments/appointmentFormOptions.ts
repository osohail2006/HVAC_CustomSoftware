import "server-only";
import { holdsSlot } from "@/lib/schedule";
import { listAppointments } from "@/server/data/appointments";
import { listCustomers } from "@/server/data/customers";
import { listTechnicians } from "@/server/data/technicians";

export async function appointmentFormOptions(currentTechnicianId?: string) {
  const [customers, technicians, appointments] = await Promise.all([listCustomers(), listTechnicians(), listAppointments()]);
  return {
    customers: customers.map(({ id, name }) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)),
    technicians: technicians.filter((t) => t.active || t.id === currentTechnicianId).map(({ id, name, services }) => ({ id, name, services })),
    booked: appointments.filter(holdsSlot).map(({ id, technicianId, start, minutes }) => ({ id, technicianId, start, minutes })),
  };
}
