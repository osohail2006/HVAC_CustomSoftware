import InvoicesView from "@/components/invoices/InvoicesView";
import PageHeader from "@/components/layout/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import { invoiceStatus, invoiceTotals, sum } from "@/lib/billing";
import { today as getToday } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { nameFinder } from "@/lib/names";
import { requirePage } from "@/server/auth";
import { listCustomers } from "@/server/data/customers";
import { listInvoices } from "@/server/data/invoices";

export default async function InvoicesPage({ searchParams }: { searchParams: { status?: string } }) {
  await requirePage("finance");
  const [invoices, customers] = await Promise.all([listInvoices(), listCustomers()]);
  const customer = nameFinder(customers);
  const today = getToday();
  const rows = invoices.map((i) => {
    const { total, paid, balance } = invoiceTotals(i);
    return { id: i.id, customer: customer(i.customerId), jobId: i.jobId, issueDate: i.issueDate, dueDate: i.dueDate, total, paid, balance, status: invoiceStatus(i, today) };
  });
  const active = rows.filter((r) => r.status !== "Cancelled");
  const overdue = rows.filter((r) => r.status === "Overdue");
  return (
    <>
      <PageHeader eyebrow="BILLING" title="Invoices" subtitle="Generate invoices, record payments and follow up on remaining dues." action={{ label: "+ New invoice", href: "/invoices/new" }} />
      <div className="kp">
        <KpiCard label="Total billed" value={money(sum(active, (r) => r.total))} note={plural(active.length, "invoice")} />
        <KpiCard label="Collected" value={money(sum(active, (r) => r.paid))} />
        <KpiCard white label="Remaining dues" value={money(sum(active, (r) => r.balance))} note={plural(active.filter((r) => r.balance > 0).length, "open invoice")} />
        <KpiCard white label="Overdue" value={money(sum(overdue, (r) => r.balance))} note={plural(overdue.length, "invoice")} />
      </div>
      <div className="cd"><InvoicesView key={searchParams.status} invoices={rows} initialStatus={searchParams.status} /></div>
    </>
  );
}
