"use client";
import Link from "next/link";
import RecordsTable from "@/components/ui/RecordsTable";
import StatusPill from "@/components/ui/StatusPill";
import { money } from "@/lib/format";

export type StockRow = { id: string; name: string; serial: string; quantity: number; status: string; prices?: { buy: number; sell: number } };

export default function InventoryView({ items }: { items: StockRow[] }) {
  const admin = items.some((i) => i.prices);
  return (
    <RecordsTable
      rows={items}
      search={(e) => `${e.name} ${e.serial}`}
      placeholder="Search equipment or serial number"
      pills={{ options: ["In stock", "Low stock", "Out of stock"], value: (e) => e.status }}
      initialSort={{ header: "Equipment", desc: false }}
      columns={[
        { header: "Equipment", cell: (e) => <b>{e.name}</b>, sort: (e) => e.name },
        { header: "Serial no.", cell: (e) => e.serial, sort: (e) => e.serial },
        { header: "On hand", cell: (e) => e.quantity, sort: (e) => e.quantity, num: true },
        ...(admin ? [
          { header: "Buy price", cell: (e: StockRow) => money(e.prices!.buy), sort: (e: StockRow) => e.prices!.buy, num: true },
          { header: "Sell price", cell: (e: StockRow) => money(e.prices!.sell), sort: (e: StockRow) => e.prices!.sell, num: true },
        ] : []),
        { header: "Status", cell: (e) => <StatusPill status={e.status} />, sort: (e) => e.quantity },
        ...(admin ? [{ header: "Action", cell: (e: StockRow) => <Link className="link" href={`/inventory/${e.id}`}>Restock / edit</Link> }] : []),
      ]}
    />
  );
}
