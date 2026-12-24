import AppointmentsView from "@/components/appointments/AppointmentsView";
import WeekBoard from "@/components/appointments/WeekBoard";
import PageHeader from "@/components/layout/PageHeader";
import { googleCalendarUrl } from "@/lib/calendar";
import { isDate, today as getToday, weekStart } from "@/lib/dates";
import { nameFinder } from "@/lib/names";
import { requirePage } from "@/server/auth";
import { listAppointments } from "@/server/data/appointments";
import { listCustomers } from "@/server/data/customers";
import { listTechnicians } from "@/server/data/technicians";

export default async function AppointmentsPage({ searchParams }: { searchParams: { week?: string } }) {
  await requirePage("records");
  const [appointments, customers, technicians] = await Promise.all([listAppointments(), listCustomers(), listTechnicians()]);
  const technician = nameFinder(technicians);
  const today = getToday();
  const rows = appointments.map((a) => {
    const customer = customers.find((c) => c.id === a.customerId) ?? { name: "Unknown", phone: "", address: "" };
    return {
      id: a.id, customer: customer.name, service: a.service, technician: technician(a.technicianId), start: a.start, status: a.status, jobId: a.jobId,
      calendarUrl: googleCalendarUrl(a, customer, technician(a.technicianId)),
    };
  });
  return (
    <>
      <PageHeader eyebrow="APPOINTMENTS" title="Appointment tracker" subtitle="Every appointment, its service, technician and status." action={{ label: "+ New appointment", href: "/appointments/new" }} />
      <WeekBoard from={weekStart(searchParams.week && isDate(searchParams.week) ? searchParams.week : today)} today={today} appointments={rows} />
      <div className="cd"><h3>All appointments</h3><AppointmentsView appointments={rows} /></div>
    </>
  );
}
