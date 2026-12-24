import Link from "next/link";
import DataTable from "@/components/ui/DataTable";
import StatusPill from "@/components/ui/StatusPill";
import { formatDate, formatTime } from "@/lib/dates";
import { listAppointments } from "@/server/data/appointments";
import { listCustomers } from "@/server/data/customers";
import { listTechnicians } from "@/server/data/technicians";
import { holdsSlot } from "@/lib/schedule";
import { nameFinder } from "@/lib/names";

export default async function UpcomingTable({ today, limit = 6 }: { today: string; limit?: number }) {
  const [appointments, customers, technicians] = await Promise.all([listAppointments(), listCustomers(), listTechnicians()]);
  const customer = nameFinder(customers), technician = nameFinder(technicians);
  const upcoming = appointments.filter((a) => a.start >= today && holdsSlot(a)).sort((a, b) => a.start.localeCompare(b.start));
  return (
    <div className="cd">
      <div className="cd-head">
        <h3>Upcoming Services &amp; Dispatches</h3>
        <div className="cd-meta"><span>{upcoming.filter((a) => a.start.startsWith(today)).length} today</span><span>{upcoming.length} upcoming</span></div>
      </div>
      <DataTable rows={upcoming.slice(0, limit)} empty="No upcoming appointments." columns={[
        { header: "Time & Date", cell: (a) => `${a.start.startsWith(today) ? "Today" : formatDate(a.start)} · ${formatTime(a.start)}` },
        { header: "Customer", cell: (a) => <b>{customer(a.customerId)}</b> },
        { header: "Service", cell: (a) => a.service },
        { header: "Technician", cell: (a) => technician(a.technicianId) },
        { header: "Status", cell: (a) => <StatusPill status={a.status} /> },
        { header: "Action", cell: (a) => a.jobId ? <Link className="link" href={`/jobs/${a.jobId}`}>View job →</Link> : <Link className="link" href={`/jobs/new?appointment=${a.id}`}>Create job →</Link> },
      ]} />
      <p className="sub small table-foot"><Link className="link" href="/appointments">All appointments →</Link></p>
    </div>
  );
}
