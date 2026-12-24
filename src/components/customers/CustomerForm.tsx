import { saveCustomer } from "@/actions/customers";
import ActionForm from "@/components/forms/ActionForm";
import Field, { Options } from "@/components/forms/Field";
import { CUSTOMER_TYPES, type Customer } from "@/types";

export default function CustomerForm({ customer }: { customer?: Customer }) {
  return (
    <ActionForm action={saveCustomer} submit={customer ? "Save changes" : "Add customer"} hidden={customer && { id: customer.id }}>
      <Field label="Name"><input name="name" required maxLength={200} defaultValue={customer?.name} /></Field>
      <Field label="Customer type"><select name="type" defaultValue={customer?.type}><Options values={CUSTOMER_TYPES} /></select></Field>
      <Field label="Phone"><input name="phone" type="tel" required maxLength={40} defaultValue={customer?.phone} /></Field>
      <Field label="Email (optional)"><input name="email" type="email" defaultValue={customer?.email} /></Field>
      <Field label="Address" wide><input name="address" required maxLength={200} defaultValue={customer?.address} /></Field>
      <Field label="Next service due (optional)"><input name="nextServiceDue" type="date" defaultValue={customer?.nextServiceDue ?? ""} /></Field>
    </ActionForm>
  );
}
