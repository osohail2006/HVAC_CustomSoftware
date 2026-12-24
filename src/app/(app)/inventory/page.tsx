import InventoryView from "@/components/inventory/InventoryView";
import PageHeader from "@/components/layout/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import { sum } from "@/lib/billing";
import { can } from "@/lib/permissions";
import { stockStatus } from "@/lib/status";
import { requirePage } from "@/server/auth";
import { listEquipment } from "@/server/data/equipment";
import { lowStock } from "@/server/data/reports";

export default async function InventoryPage() {
  const user = await requirePage("records");
  const admin = can(user.role, "manage") && can(user.role, "finance");
  const [equipment, low] = await Promise.all([listEquipment(), lowStock()]);
  return (
    <>
      <PageHeader eyebrow="STOCK" title="Equipment inventory" subtitle="Heating and cooling appliances coming in and going out." action={admin ? { label: "+ Add stock", href: "/inventory/new" } : undefined} />
      <div className="kp">
        <KpiCard label="Item types" value={String(equipment.length)} note="In stock list" />
        <KpiCard label="Units in stock" value={String(sum(equipment, (e) => e.quantity))} note="All items" />
        <KpiCard white label="Low or out" value={String(low.length)} note="Needs reorder" />
      </div>
      <div className="cd">
        <h3>Stock list</h3>
        <InventoryView items={equipment.map((e) => ({
          id: e.id, name: e.name, serial: e.serial, quantity: e.quantity, status: stockStatus(e.quantity),
          ...(admin && { prices: { buy: e.buyPrice, sell: e.sellPrice } }),
        }))} />
      </div>
    </>
  );
}
