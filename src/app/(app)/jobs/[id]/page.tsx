import Link from "next/link";
import { notFound } from "next/navigation";
import { changeJobStatus } from "@/actions/jobs";
import ActionForm from "@/components/forms/ActionForm";
import Field, { Options } from "@/components/forms/Field";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/ui/DataTable";
import StatusPill from "@/components/ui/StatusPill";
import { invoiceStatus, invoiceTotals } from "@/lib/billing";
import { formatDate, today } from "@/lib/dates";
import { money } from "@/lib/format";
import { nameFinder } from "@/lib/names";
import { can } from "@/lib/permissions";
import { requirePage } from "@/server/auth";
import { getCustomer } from "@/server/data/customers";
import { listEquipment } from "@/server/data/equipment";
import { getJobInvoice } from "@/server/data/invoices";
import { getJob } from "@/server/data/jobs";
import { listTechnicians } from "@/server/data/technicians";
import { JOB_STATUSES } from "@/types";

export default async function JobPage({ params }: { params: { id: string } }) {
  const user = await requirePage("records");
  const job = await getJob(params.id);
  if (!job) notFound();
  const [customer, technicians, equipment, invoice] = await Promise.all([getCustomer(job.customerId), listTechnicians(), listEquipment(), getJobInvoice(job.id)]);
  const item = nameFinder(equipment);
  return (
    <>
      <PageHeader eyebrow={`JOB ${job.id}`} title={job.service} subtitle={`${customer?.name} · ${formatDate(job.date)}`}>
        {!invoice && <Link className="btn ghost" href={`/jobs/${job.id}/edit`}>Edit</Link>}
      </PageHeader>
      <div className="row2">
        <div className="cd">
          <h3>Service record</h3>
          <div className="d-row"><span>Customer</span><b><Link className="link" href={`/customers?id=${job.customerId}`}>{customer?.name}</Link></b></div>
          <div className="d-row"><span>Address</span><b>{customer?.address}</b></div>
          <div className="d-row"><span>Phone</span><b>{customer?.phone}</b></div>
          <div className="d-row"><span>Service type</span><b>{job.type}</b></div>
          <div className="d-row"><span>Technician</span><b>{nameFinder(technicians)(job.technicianId)}</b></div>
          <div className="d-row"><span>Status</span><StatusPill status={job.status} /></div>
          <div className="d-row"><span>Service charge</span><b>{money(job.charge)}</b></div>
          {job.notes && <><h3 className="cust-sec">Notes</h3><p className="notes">{job.notes}</p></>}
          <h3 className="cust-sec">Equipment used</h3>
          <DataTable rows={job.parts} empty="No equipment used." columns={[
            { header: "Equipment", cell: (p) => item(p.equipmentId) },
            { header: "Quantity", cell: (p) => p.quantity, num: true },
          ]} />
        </div>
        <div className="stack">
          <div className="cd">
            <h3>Update status</h3>
            <ActionForm key={job.status} action={changeJobStatus} submit="Update" hidden={{ id: job.id }}>
              <Field label="Status" wide><select name="status" defaultValue={job.status}><Options values={JOB_STATUSES} /></select></Field>
            </ActionForm>
          </div>
          {can(user.role, "finance") && (
            <div className="cd">
              <h3>Billing</h3>
              {invoice ? (
                <>
                  <div className="d-row"><span>Invoice</span><b><Link className="link" href={`/invoices/${invoice.id}`}>{invoice.id}</Link></b></div>
                  <div className="d-row"><span>Status</span><StatusPill status={invoiceStatus(invoice, today())} /></div>
                  <div className="d-row"><span>Total</span><b>{money(invoiceTotals(invoice).total)}</b></div>
                  <div className="d-row"><span>Remaining</span><b>{money(invoiceTotals(invoice).balance)}</b></div>
                </>
              ) : job.status === "Cancelled" ? <p className="sub small">Cancelled jobs can&apos;t be invoiced.</p> : (
                <>
                  <p className="sub small">Not invoiced yet.</p>
                  <Link className="btn" href={`/invoices/new?job=${job.id}`}>Generate invoice</Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
