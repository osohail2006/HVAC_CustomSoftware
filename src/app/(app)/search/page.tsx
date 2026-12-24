import Link from "next/link";
import TopBar from "@/components/overview/TopBar";
import { formatDate } from "@/lib/dates";
import { nameFinder } from "@/lib/names";
import { can } from "@/lib/permissions";
import { requirePage } from "@/server/auth";
import { listCustomers } from "@/server/data/customers";
import { listEquipment } from "@/server/data/equipment";
import { listInvoices } from "@/server/data/invoices";
import { listJobs } from "@/server/data/jobs";

const LIMIT = 20;

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const user = await requirePage("records");
  const query = String(searchParams.q ?? "").trim();
  const q = query.toLowerCase();
  const [customers, jobs, equipment, invoices] = await Promise.all([listCustomers(), listJobs(), listEquipment(), can(user.role, "finance") ? listInvoices() : []]);
  const customer = nameFinder(customers);
  const hit = (...values: string[]) => q !== "" && values.join(" ").toLowerCase().includes(q);
  const groups = [
    { title: "Customers", rows: customers.filter((c) => hit(c.name, c.phone, c.email, c.address)).map((c) => ({ key: c.id, href: `/customers?id=${c.id}`, name: c.name, note: `${c.phone} · ${c.address}` })) },
    { title: "Jobs", rows: jobs.filter((j) => hit(j.id, j.service, customer(j.customerId))).reverse().map((j) => ({ key: j.id, href: `/jobs/${j.id}`, name: `${j.id} · ${j.service}`, note: `${customer(j.customerId)} · ${formatDate(j.date)}` })) },
    { title: "Invoices", rows: invoices.filter((i) => hit(i.id, i.jobId, customer(i.customerId))).reverse().map((i) => ({ key: i.id, href: `/invoices/${i.id}`, name: i.id, note: `${customer(i.customerId)} · ${formatDate(i.issueDate)}` })) },
    { title: "Equipment", rows: equipment.filter((e) => hit(e.name, e.serial)).map((e) => ({ key: e.id, href: can(user.role, "manage") ? `/inventory/${e.id}` : "/inventory", name: e.name, note: `${e.serial} · ${e.quantity} in stock` })) },
  ].filter((g) => g.rows.length);
  return (
    <>
      <TopBar title="Search" query={query} />
      {groups.map((g) => (
        <div className="cd" key={g.title}>
          <h3>{g.title} ({g.rows.length})</h3>
          {g.rows.slice(0, LIMIT).map((r) => <Link className="kv result" key={r.key} href={r.href}><b>{r.name}</b><span>{r.note}</span></Link>)}
          {g.rows.length > LIMIT && <p className="sub small table-foot">Showing the first {LIMIT}. Type more to narrow it down.</p>}
        </div>
      ))}
      {groups.length === 0 && <div className="cd">{query ? `Nothing found for “${query}”.` : "Type something to search."}</div>}
    </>
  );
}
