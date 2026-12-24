// All invoice maths lives here; used by the server and by the live totals in the invoice form.
import type { Invoice, InvoiceLine, InvoiceStatus } from "@/types";

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const sum = <T>(rows: T[], pick: (row: T) => number) => round2(rows.reduce((s, r) => s + pick(r), 0));

export function lineTotals(lines: Pick<InvoiceLine, "quantity" | "unitPrice">[], taxRate: number) {
  const subtotal = sum(lines, (l) => round2(l.quantity * l.unitPrice));
  const tax = round2((subtotal * taxRate) / 100);
  return { subtotal, tax, total: round2(subtotal + tax) };
}

export function invoiceTotals(inv: Invoice) {
  const totals = lineTotals(inv.lines, inv.taxRate);
  const paid = sum(inv.payments, (p) => p.amount);
  return { ...totals, paid, balance: inv.cancelled ? 0 : round2(totals.total - paid), cost: sum(inv.lines, (l) => l.quantity * l.unitCost) };
}

export function invoiceStatus(inv: Invoice, today: string): InvoiceStatus {
  if (inv.cancelled) return "Cancelled";
  const { paid, balance } = invoiceTotals(inv);
  if (balance <= 0) return "Paid";
  if (inv.dueDate < today) return "Overdue";
  return paid > 0 ? "Partly paid" : "Unpaid";
}
