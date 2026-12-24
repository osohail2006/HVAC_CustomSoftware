import { notFound } from "next/navigation";
import { changeStock } from "@/actions/inventory";
import ActionForm from "@/components/forms/ActionForm";
import Field from "@/components/forms/Field";
import EquipmentForm from "@/components/inventory/EquipmentForm";
import PageHeader from "@/components/layout/PageHeader";
import { plural } from "@/lib/format";
import { requirePage } from "@/server/auth";
import { getEquipment } from "@/server/data/equipment";

export default async function EquipmentPage({ params }: { params: { id: string } }) {
  await requirePage("manage");
  const item = await getEquipment(params.id);
  if (!item) notFound();
  return (
    <>
      <PageHeader eyebrow="STOCK" title={item.name} subtitle={`${plural(item.quantity, "unit")} in stock · ${item.serial}`} />
      <div className="row2">
        <div className="cd"><h3>Item details</h3><EquipmentForm item={item} /></div>
        <div className="cd">
          <h3>Restock</h3>
          <ActionForm action={changeStock} submit="Update stock" hidden={{ id: item.id }}>
            <Field label="Units" hint="Negative to remove, e.g. -1 for a damaged unit"><input name="units" type="number" step="1" min={-item.quantity} required /></Field>
            <Field label="Price paid per unit ($)" hint="Averaged with the units you already have"><input name="buyPrice" type="number" min="0" step="0.01" required defaultValue={item.buyPrice} /></Field>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
