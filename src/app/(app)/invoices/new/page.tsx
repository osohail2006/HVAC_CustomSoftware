import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import InvoiceForm from "@/components/invoices/InvoiceForm";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/ui/DataTable";
import { business } from "@/config/business";
import { addDays, formatDate, today as getToday } from "@/lib/dates";
import { money } from "@/lib/format";
import { nameFinder } from "@/lib/names";
import { requirePage } from "@/server/auth";
import { listCustomers } from "@/server/data/customers";
import { listEquipment } from "@/server/data/equipment";
import { getJobInvoice } from "@/server/data/invoices";
import { getJob } from "@/server/data/jobs";
import { uninvoicedJobs } from "@/server/data/reports";

export default async function NewInvoicePage({ searchParams }: { searchParams: { job?: string } }) {
  await requirePage("finance");
  const customer = nameFinder(await listCustomers());

  if (!searchParams.job) {
    const jobs = (await uninvoicedJobs()).sort((a, b) => b.date.localeCompare(a.date));
    return (
      <>
        <PageHeader eyebrow="BILLING" title="New invoice" subtitle="Choose the completed job to invoice." />
        <div className="cd">
          <DataTable rows={jobs} empty="Every completed job has been invoiced." columns={[
            { header: "Job", cell: (j) => <Link className="link" href={`/jobs/${j.id}`}>{j.id}</Link> },
            { header: "Customer", cell: (j) => <b>{customer(j.customerId)}</b> },
            { header: "Service", cell: (j) => j.service },
            { header: "Date", cell: (j) => formatDate(j.date) },
            { header: "Charge", cell: (j) => money(j.charge), num: true },
            { header: "Action", cell: (j) => <Link className="link" href={`/invoices/new?job=${j.id}`}>Invoice this job →</Link> },
          ]} />
        </div>
      </>
    );
  }

  const job = await getJob(searchParams.job);
  if (!job) notFound();
  const existing = await getJobInvoice(job.id);
  if (existing) redirect(`/invoices/${existing.id}`);
  const equipment = await listEquipment();
  const today = getToday();
  const lines = [
    { equipmentId: null, description: `${job.service} – labour`, quantity: 1, unitPrice: job.charge },
    ...job.parts.map((p) => {
      const item = equipment.find((e) => e.id === p.equipmentId);
      return { equipmentId: p.equipmentId, description: item?.name ?? "", quantity: p.quantity, unitPrice: item?.sellPrice ?? 0 };
    }),
  ];
  return (
    <>
      <PageHeader eyebrow="BILLING" title="New invoice" subtitle={`${customer(job.customerId)} · ${job.service} · ${job.id}`} />
      <div className="cd narrow">
        <InvoiceForm jobId={job.id} equipment={equipment} initialLines={lines} issueDate={today} dueDate={addDays(today, business.paymentTermsDays)} taxRate={business.defaultTaxRate} />
      </div>
    </>
  );
}
