import Link from "next/link";
import TopBar from "@/components/overview/TopBar";
import UpcomingTable from "@/components/overview/UpcomingTable";
import KpiCard from "@/components/ui/KpiCard";
import { today as getToday } from "@/lib/dates";
import { holdsSlot } from "@/lib/schedule";
import { listAppointments } from "@/server/data/appointments";
import { listCustomers } from "@/server/data/customers";
import { listJobs } from "@/server/data/jobs";

/** Overview for data entry: work to do, no money. */
export default async function StaffOverview() {
  const today = getToday();
  const [appointments, customers, jobs] = await Promise.all([listAppointments(), listCustomers(), listJobs()]);
  return (
    <>
      <TopBar title="Overview" />
      <div className="btn-row">
        <Link className="btn" href="/jobs/new">+ New job</Link>
        <Link className="btn ghost" href="/customers/new">+ Add customer</Link>
        <Link className="btn ghost" href="/appointments/new">+ New appointment</Link>
      </div>
      <div className="kp">
        <KpiCard white label="Appointments today" value={String(appointments.filter((a) => a.start.startsWith(today) && holdsSlot(a)).length)} />
        <KpiCard white label="Open jobs" value={String(jobs.filter((j) => j.status === "Scheduled" || j.status === "In progress").length)} note="Scheduled or in progress" />
        <KpiCard white label="Customers" value={String(customers.length)} />
      </div>
      <UpcomingTable today={today} limit={10} />
    </>
  );
}
