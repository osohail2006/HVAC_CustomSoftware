"use server";
import { today } from "@/lib/dates";
import { run } from "@/server/action";
import { addPayment, cancelInvoice, createInvoice, removePayment } from "@/server/data/invoices";
import { UserError } from "@/server/errors";
import { checkNumber, date, list, number, oneOf, text } from "@/server/form";
import { PAYMENT_METHODS, type FormState } from "@/types";

export async function generateInvoice(_: FormState, fd: FormData): Promise<FormState> {
  return run("finance", async () => {
    const lines = list(fd, "lines").map((l) => {
      const equipmentId = l.equipmentId ? String(l.equipmentId) : null;
      const description = String(l.description ?? "").trim().slice(0, 200);
      if (!equipmentId && !description) throw new UserError("Every line needs a description.");
      return {
        equipmentId, description,
        quantity: checkNumber(l.quantity, "Quantity", { min: 1, max: 9999, integer: true }),
        unitPrice: checkNumber(l.unitPrice, "Unit price"),
      };
    });
    const invoice = await createInvoice({
      jobId: text(fd, "jobId", "Job"),
      issueDate: date(fd, "issueDate", "Issue date"),
      dueDate: date(fd, "dueDate", "Due date"),
      taxRate: number(fd, "taxRate", "Tax rate", { max: 100 }),
      lines,
    });
    return `/invoices/${invoice.id}`;
  });
}
export async function recordPayment(_: FormState, fd: FormData): Promise<FormState> {
  return run("finance", async () => {
    const paidOn = date(fd, "date", "Payment date");
    if (paidOn > today()) throw new UserError("The payment date can't be in the future.");
    await addPayment(text(fd, "id", "Invoice"), {
      date: paidOn,
      amount: number(fd, "amount", "Amount", { min: 0.01 }),
      method: oneOf(fd, "method", "Payment method", PAYMENT_METHODS),
    });
  });
}
export async function undoPayment(_: FormState, fd: FormData): Promise<FormState> {
  return run("finance", () => removePayment(text(fd, "id", "Invoice"), text(fd, "paymentId", "Payment")));
}
export async function voidInvoice(_: FormState, fd: FormData): Promise<FormState> {
  return run("finance", () => cancelInvoice(text(fd, "id", "Invoice")));
}
