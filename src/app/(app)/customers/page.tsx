import CustomersView, { type CustomerRow } from "@/components/customers/CustomersView";
import PageHeader from "@/components/layout/PageHeader";
import { invoiceStatus, invoiceTotals, sum } from "@/lib/billing";
import { today as getToday } from "@/lib/dates";
import { nameFinder } from "@/lib/names";
import { can } from "@/lib/permissions";
import { requirePage } from "@/server/auth";
import { listCustomers } from "@/server/data/customers";
import { listInvoices } from "@/server/data/invoices";
import { listJobs } from "@/server/data/jobs";
import { listTechnicians } from "@/server/data/technicians";

export default async function CustomersPage({ searchParams }: { searchParams: { id?: string } }) {
  const user = await requirePage("records");
  const finance = can(user.role, "finance");
  const [customers, jobs, technicians, invoices] = await Promise.all([listCustomers(), listJobs(), listTechnicians(), finance ? listInvoices() : []]);
  const technician = nameFinder(technicians);
  const today = getToday();

  const rows = customers.map((c): CustomerRow => {
    const history = jobs.filter((j) => j.customerId === c.id).sort((a, b) => b.date.localeCompare(a.date));
    const row: CustomerRow = {
      ...c,
      lastService: history.find((j) => j.status === "Completed")?.date ?? "",
      history: history.map((j) => ({ id: j.id, service: j.service, date: j.date, technician: technician(j.technicianId), charge: j.charge, status: j.status })),
    };
    if (finance) {
      const mine = invoices.filter((i) => i.customerId === c.id).sort((a, b) => b.issueDate.localeCompare(a.issueDate));
      row.billing = {
        billed: sum(mine.filter((i) => !i.cancelled), (i) => invoiceTotals(i).total),
        balance: sum(mine, (i) => invoiceTotals(i).balance),
        invoices: mine.map((i) => ({ id: i.id, date: i.issueDate, total: invoiceTotals(i).total, status: invoiceStatus(i, today) })),
      };
    }
    return row;
  });

  return (
    <>
      <PageHeader eyebrow="CUSTOMER RECORDS" title="Customers" subtitle="Select a customer to see every service they have had." action={{ label: "+ Add customer", href: "/customers/new" }} />
      <CustomersView key={searchParams.id} customers={rows} initialId={searchParams.id} />
    </>
  );
}
