"use client";
import Link from "next/link";
import RecordsTable from "@/components/ui/RecordsTable";
import StatusPill from "@/components/ui/StatusPill";
import { formatDate } from "@/lib/dates";
import { money } from "@/lib/format";

export type InvoiceRow = { id: string; customer: string; jobId: string; issueDate: string; dueDate: string; total: number; paid: number; balance: number; status: string };
const STATUSES = ["Unpaid", "Partly paid", "Overdue", "Paid", "Cancelled"];

export default function InvoicesView({ invoices, initialStatus }: { invoices: InvoiceRow[]; initialStatus?: string }) {
  return (
    <RecordsTable
      rows={invoices}
      search={(i) => `${i.id} ${i.jobId} ${i.customer}`}
      placeholder="Search invoice, job or customer"
      pills={{ options: STATUSES, value: (i) => i.status, initial: initialStatus && STATUSES.includes(initialStatus) ? initialStatus : undefined }}
      selects={[{ label: "Customer", value: (i) => i.customer }]}
      initialSort={{ header: "Issued", desc: true }}
      columns={[
        { header: "Invoice", cell: (i) => <Link className="link" href={`/invoices/${i.id}`}>{i.id}</Link>, sort: (i) => i.id },
        { header: "Customer", cell: (i) => <b>{i.customer}</b>, sort: (i) => i.customer },
        { header: "Job", cell: (i) => <Link className="link" href={`/jobs/${i.jobId}`}>{i.jobId}</Link>, sort: (i) => i.jobId },
        { header: "Issued", cell: (i) => formatDate(i.issueDate), sort: (i) => i.issueDate },
        { header: "Due", cell: (i) => formatDate(i.dueDate), sort: (i) => i.dueDate },
        { header: "Status", cell: (i) => <StatusPill status={i.status} />, sort: (i) => i.status },
        { header: "Total", cell: (i) => money(i.total), sort: (i) => i.total, num: true },
        { header: "Paid", cell: (i) => money(i.paid), sort: (i) => i.paid, num: true },
        { header: "Remaining", cell: (i) => <b>{money(i.balance)}</b>, sort: (i) => i.balance, num: true },
      ]}
    />
  );
}
