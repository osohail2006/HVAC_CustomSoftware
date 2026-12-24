import "server-only";
import { invoiceTotals, lineTotals } from "@/lib/billing";
import { money } from "@/lib/format";
import { UserError } from "@/server/errors";
import { nextId, read, transaction, type Db } from "@/server/store";
import type { Invoice, InvoiceLine, Payment } from "@/types";

export const listInvoices = async () => (await read()).invoices;
export const getInvoice = async (id: string) => (await read()).invoices.find((i) => i.id === id) ?? null;
export const getJobInvoice = async (jobId: string) => (await read()).invoices.find((i) => i.jobId === jobId && !i.cancelled) ?? null;

export type InvoiceInput = Pick<Invoice, "jobId" | "issueDate" | "dueDate" | "taxRate"> & { lines: Omit<InvoiceLine, "unitCost">[] };

function find(db: Db, id: string) {
  const invoice = db.invoices.find((i) => i.id === id);
  if (!invoice) throw new UserError("This invoice no longer exists.");
  return invoice;
}

/** Creates the invoice and takes its equipment out of stock as one step: both happen or neither does. */
export const createInvoice = (input: InvoiceInput) =>
  transaction((db) => {
    const job = db.jobs.find((j) => j.id === input.jobId);
    if (!job || job.status === "Cancelled") throw new UserError("Choose a job that isn't cancelled.");
    const existing = db.invoices.find((i) => i.jobId === job.id && !i.cancelled);
    if (existing) throw new UserError(`This job is already on invoice ${existing.id}.`);
    if (input.dueDate < input.issueDate) throw new UserError("The due date can't be before the issue date.");
    if (lineTotals(input.lines, input.taxRate).total <= 0) throw new UserError("The invoice total must be more than $0.");

    const lines = input.lines.map((line): InvoiceLine => {
      if (!line.equipmentId) return { ...line, unitCost: 0 };
      const item = db.equipment.find((e) => e.id === line.equipmentId);
      if (!item) throw new UserError("Choose equipment from the stock list.");
      if (item.quantity < line.quantity) throw new UserError(`Not enough ${item.name} in stock (${item.quantity} left).`);
      item.quantity -= line.quantity;
      return { ...line, description: item.name, unitCost: item.buyPrice };
    });
    const invoice: Invoice = { ...input, id: nextId(db, "INV"), customerId: job.customerId, lines, payments: [], cancelled: false };
    db.invoices.push(invoice);
    return invoice;
  });

export const addPayment = (id: string, payment: Omit<Payment, "id">) =>
  transaction((db) => {
    const invoice = find(db, id);
    if (invoice.cancelled) throw new UserError("This invoice is cancelled.");
    const { balance } = invoiceTotals(invoice);
    if (payment.amount > balance) throw new UserError(`Only ${money(balance)} is still owed on this invoice.`);
    invoice.payments.push({ id: nextId(db, "P"), ...payment });
  });
export const removePayment = (id: string, paymentId: string) =>
  transaction((db) => {
    const invoice = find(db, id);
    invoice.payments = invoice.payments.filter((p) => p.id !== paymentId);
  });

/** Cancelled invoices stay on file but don't count as revenue, and their equipment goes back into stock. */
export const cancelInvoice = (id: string) =>
  transaction((db) => {
    const invoice = find(db, id);
    if (invoice.cancelled) throw new UserError("This invoice is already cancelled.");
    if (invoice.payments.length) throw new UserError("Remove the recorded payments before cancelling this invoice.");
    invoice.cancelled = true;
    for (const line of invoice.lines) {
      const item = db.equipment.find((e) => e.id === line.equipmentId);
      if (item) item.quantity += line.quantity;
    }
  });
