import { saveEquipment } from "@/actions/inventory";
import ActionForm from "@/components/forms/ActionForm";
import Field from "@/components/forms/Field";
import type { Equipment } from "@/types";

export default function EquipmentForm({ item }: { item?: Equipment }) {
  return (
    <ActionForm action={saveEquipment} submit={item ? "Save changes" : "Add to stock"} hidden={item && { id: item.id }}>
      <Field label="Equipment name"><input name="name" required maxLength={200} defaultValue={item?.name} /></Field>
      <Field label="Serial number"><input name="serial" required maxLength={80} defaultValue={item?.serial} /></Field>
      <Field label="Buy price ($)" hint="What you pay per unit"><input name="buyPrice" type="number" min="0" step="0.01" required defaultValue={item?.buyPrice} /></Field>
      <Field label="Sell price ($)" hint="What customers are charged on an invoice"><input name="sellPrice" type="number" min="0" step="0.01" required defaultValue={item?.sellPrice} /></Field>
      {!item && <Field label="Quantity"><input name="quantity" type="number" min="0" step="1" required /></Field>}
    </ActionForm>
  );
}
