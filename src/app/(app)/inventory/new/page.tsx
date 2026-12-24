import EquipmentForm from "@/components/inventory/EquipmentForm";
import PageHeader from "@/components/layout/PageHeader";
import { requirePage } from "@/server/auth";

export default async function NewEquipmentPage() {
  await requirePage("manage");
  return (
    <>
      <PageHeader eyebrow="STOCK" title="Add stock" subtitle="A new item. For more of an existing item, use Restock in the stock list." />
      <div className="cd narrow"><EquipmentForm /></div>
    </>
  );
}
