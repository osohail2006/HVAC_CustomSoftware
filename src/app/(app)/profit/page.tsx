import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/ui/DataTable";
import KpiCard from "@/components/ui/KpiCard";
import { round2, sum } from "@/lib/billing";
import { money, plural } from "@/lib/format";
import { requirePage } from "@/server/auth";
import { listEquipment } from "@/server/data/equipment";
import { soldEquipment } from "@/server/data/reports";
import type { Equipment } from "@/types";

const expected = (e: Equipment) => round2(e.quantity * (e.sellPrice - e.buyPrice));

export default async function ProfitPage() {
  await requirePage("finance");
  const [equipment, sold] = await Promise.all([listEquipment(), soldEquipment()]);
  const items = equipment.filter((e) => e.quantity > 0);
  const paid = sum(items, (e) => e.quantity * e.buyPrice);
  const units = sum(items, (e) => e.quantity);
  const earned = sum(sold, (s) => s.profit);
  const soldUnits = sum(sold, (s) => s.units);
  return (
    <>
      <PageHeader eyebrow="PROFIT" title="Equipment profit" subtitle="What you paid for each item and what you make on it." action={{ label: "+ Add stock", href: "/inventory/new" }} />
      <div className="kp">
        <KpiCard label="Profit earned" value={money(earned)} note={`${plural(soldUnits, "unit")} sold on invoices`} />
        <KpiCard label="Paid for equipment in stock" value={money(paid)} note={`${plural(items.length, "item")} · ${plural(units, "unit")}, buy price × quantity`} />
        <KpiCard white label="Expected profit" value={money(sum(items, expected))} note="If everything in stock sells at its sell price" />
      </div>
      <div className="cd">
        <h3>Sold equipment</h3>
        <DataTable rows={sold} empty="No equipment sold yet." footer={["Total", soldUnits, money(sum(sold, (s) => s.cost)), money(sum(sold, (s) => s.revenue)), money(earned)]} columns={[
          { header: "Equipment", cell: (s) => <b>{s.name}</b> },
          { header: "Units sold", cell: (s) => s.units, num: true },
          { header: "Bought for", cell: (s) => money(s.cost), num: true },
          { header: "Sold for", cell: (s) => money(s.revenue), num: true },
          { header: "Profit", cell: (s) => <b className="good">{money(s.profit)}</b>, num: true },
        ]} />
      </div>
      <div className="cd">
        <h3>In stock</h3>
        <DataTable rows={items} footer={["Total", "", units, money(paid), "", money(sum(items, expected))]} columns={[
          { header: "Equipment", cell: (e) => <b>{e.name}</b> },
          { header: "Serial no.", cell: (e) => e.serial },
          { header: "Quantity", cell: (e) => e.quantity, num: true },
          { header: "Buy price", cell: (e) => money(e.buyPrice), num: true },
          { header: "Sell price", cell: (e) => money(e.sellPrice), num: true },
          { header: "Expected profit", cell: (e) => <b className="good">{money(expected(e))}</b>, num: true },
        ]} />
      </div>
    </>
  );
}
