"use server";
import { run } from "@/server/action";
import { createCustomer, updateCustomer } from "@/server/data/customers";
import { date, oneOf, text } from "@/server/form";
import { CUSTOMER_TYPES, type FormState } from "@/types";

export async function saveCustomer(_: FormState, fd: FormData): Promise<FormState> {
  return run("records", async () => {
    const id = text(fd, "id", "ID", { required: false });
    const input = {
      name: text(fd, "name", "Name"),
      phone: text(fd, "phone", "Phone", { max: 40 }),
      email: text(fd, "email", "Email", { required: false }),
      address: text(fd, "address", "Address"),
      type: oneOf(fd, "type", "Customer type", CUSTOMER_TYPES),
      nextServiceDue: fd.get("nextServiceDue") ? date(fd, "nextServiceDue", "Next service due") : null,
    };
    const customer = id ? await updateCustomer(id, input) : await createCustomer(input);
    return `/customers?id=${customer.id}`;
  });
}
