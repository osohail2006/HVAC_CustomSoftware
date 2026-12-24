"use client";
import Link from "next/link";
import { useState } from "react";
import RecordsTable from "@/components/ui/RecordsTable";
import StatusPill from "@/components/ui/StatusPill";
import { formatDate } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { CUSTOMER_TYPES, type Customer } from "@/types";

export type CustomerRow = Customer & {
  lastService: string;
  history: { id: string; service: string; date: string; technician: string; charge: number; status: string }[];
  /** Admin only; absent for data entry. */
  billing?: { billed: number; balance: number; invoices: { id: string; date: string; total: number; status: string }[] };
};

export default function CustomersView({ customers, initialId }: { customers: CustomerRow[]; initialId?: string }) {
  const [selectedId, setSelectedId] = useState<string | null>(initialId ?? null);
  const c = customers.find((x) => x.id === selectedId);
  const finance = customers.some((x) => x.billing);

  return (
    <div className={`cust-grid${c ? " open" : ""}`}>
      <div className="cd">
        <RecordsTable
          rows={customers}
          search={(x) => `${x.name} ${x.phone} ${x.email} ${x.address}`}
          placeholder="Search name, phone, email or address"
          pills={{ options: CUSTOMER_TYPES, value: (x) => x.type }}
          initialSort={{ header: "Last service", desc: true }}
          rowClass={(x) => (x.id === selectedId ? "cust-row on" : "cust-row")}
          onRowClick={(x) => setSelectedId((id) => (id === x.id ? null : x.id))}
          columns={[
            { header: "Customer", cell: (x) => <button type="button" className="row-btn" aria-expanded={x.id === selectedId}>{x.name}</button>, sort: (x) => x.name },
            { header: "Phone", cell: (x) => x.phone },
            { header: "Address", cell: (x) => x.address },
            { header: "Last service", cell: (x) => (x.lastService ? formatDate(x.lastService) : "—"), sort: (x) => x.lastService },
            { header: "Jobs", cell: (x) => x.history.length, sort: (x) => x.history.length, num: true },
            ...(finance ? [{ header: "Owes", cell: (x: CustomerRow) => money(x.billing?.balance ?? 0), sort: (x: CustomerRow) => x.billing?.balance ?? 0, num: true }] : []),
          ]}
        />
      </div>

      {c && (
        <div className="cd cust-detail">
          <div className="eyebrow-small">CUSTOMER DETAILS</div>
          <h3 className="cust-name">{c.name}</h3>
          <div className="btn-row">
            <Link className="btn sm" href={`/jobs/new?customer=${c.id}`}>+ New job</Link>
            <Link className="btn sm ghost" href={`/appointments/new?customer=${c.id}`}>Book appointment</Link>
            <Link className="btn sm ghost" href={`/customers/${c.id}/edit`}>Edit</Link>
          </div>
          <div className="d-row"><span>Phone</span><b>{c.phone}</b></div>
          <div className="d-row"><span>Email</span><b>{c.email || "—"}</b></div>
          <div className="d-row"><span>Address</span><b>{c.address}</b></div>
          <div className="d-row"><span>Next service due</span><b>{c.nextServiceDue ? formatDate(c.nextServiceDue) : "—"}</b></div>
          {c.billing && (
            <>
              <div className="d-row"><span>Total billed</span><b>{money(c.billing.billed)}</b></div>
              <div className="d-row"><span>Remaining dues</span><b className={c.billing.balance ? "bad" : "good"}>{money(c.billing.balance)}</b></div>
            </>
          )}

          <h3 className="cust-sec">Service history · {plural(c.history.length, "job")}</h3>
          <ul className="hist">
            {c.history.map((h) => (
              <li key={h.id}>
                <Link href={`/jobs/${h.id}`}><b>{h.service}</b></Link>
                <span>{formatDate(h.date)} · {h.technician} · {money(h.charge)}{h.status !== "Completed" && ` · ${h.status}`}</span>
              </li>
            ))}
          </ul>
          {c.history.length === 0 && <p className="sub small">No services recorded yet.</p>}

          {c.billing && c.billing.invoices.length > 0 && (
            <>
              <h3 className="cust-sec">Invoices</h3>
              {c.billing.invoices.map((i) => (
                <div className="d-row" key={i.id}>
                  <span><Link className="link" href={`/invoices/${i.id}`}>{i.id}</Link> · {formatDate(i.date)}</span>
                  <span className="d-end"><b>{money(i.total)}</b><StatusPill status={i.status} /></span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
