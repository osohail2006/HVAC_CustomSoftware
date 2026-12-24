import JobsView from "@/components/jobs/JobsView";
import PageHeader from "@/components/layout/PageHeader";
import { invoiceStatus } from "@/lib/billing";
import { today as getToday } from "@/lib/dates";
import { nameFinder } from "@/lib/names";
import { can } from "@/lib/permissions";
import { requirePage } from "@/server/auth";
import { listCustomers } from "@/server/data/customers";
import { listInvoices } from "@/server/data/invoices";
import { listJobs } from "@/server/data/jobs";
import { listTechnicians } from "@/server/data/technicians";

export default async function JobsPage() {
  const user = await requirePage("records");
  const finance = can(user.role, "finance");
  const [jobs, customers, technicians, invoices] = await Promise.all([listJobs(), listCustomers(), listTechnicians(), finance ? listInvoices() : []]);
  const customer = nameFinder(customers), technician = nameFinder(technicians);
  const today = getToday();
  const billing = new Map(invoices.filter((i) => !i.cancelled).map((i) => [i.jobId, invoiceStatus(i, today)]));
  return (
    <>
      <PageHeader eyebrow="SERVICE JOBS" title="Service jobs" subtitle="Track what was done, for whom, by which technician." action={{ label: "+ New job", href: "/jobs/new" }} />
      <div className="cd">
        <JobsView jobs={jobs.map((j) => ({
          id: j.id, customer: customer(j.customerId), service: j.service, type: j.type, technician: technician(j.technicianId), date: j.date, status: j.status, charge: j.charge,
          ...(finance && { billing: billing.get(j.id) ?? "Not invoiced" }),
        }))} />
      </div>
    </>
  );
}
