import "server-only";
import { invoiceStatus, invoiceTotals, round2, sum } from "@/lib/billing";
import { addMonths, monthEnd, monthStart } from "@/lib/dates";
import { stockStatus } from "@/lib/status";
import { read } from "@/server/store";
import { SERVICE_TYPES } from "@/types";

/**
 * Revenue  = invoices issued in the period, before tax, cancelled ones excluded (paid or not).
 * Expenses = buy price of the equipment on those invoices + recorded expenses.
 * Buying stock is not an expense until it is sold, so nothing is counted twice.
 */
export async function periodSummary(from: string, to: string) {
  const db = await read();
  const within = (date: string) => date >= from && date <= to;
  const totals = db.invoices.filter((i) => !i.cancelled && within(i.issueDate)).map(invoiceTotals);
  const revenue = sum(totals, (t) => t.subtotal);
  const equipmentCost = sum(totals, (t) => t.cost);
  const running = sum(db.expenses.filter((e) => within(e.date)), (e) => e.amount);
  const expenses = round2(equipmentCost + running);
  const done = db.jobs.filter((j) => j.status === "Completed" && within(j.date));
  return {
    revenue, equipmentCost, running, expenses,
    profit: round2(revenue - expenses),
    jobsCompleted: done.length,
    serviceMix: SERVICE_TYPES.map((type) => ({ label: type, jobs: done.filter((j) => j.type === type).length })),
  };
}

export async function monthlyPerformance(today: string, months = 6) {
  const starts = Array.from({ length: months }, (_, i) => monthStart(addMonths(today, i - months + 1)));
  return Promise.all(
    starts.map(async (month) => {
      const { revenue, expenses } = await periodSummary(month, monthEnd(month));
      return { month, revenue, expenses };
    }),
  );
}

/** Everything still owed, largest first. */
export async function openDues(today: string) {
  const db = await read();
  return db.invoices
    .map((i) => ({
      id: i.id, customerId: i.customerId, dueDate: i.dueDate, balance: invoiceTotals(i).balance, status: invoiceStatus(i, today),
      customer: db.customers.find((c) => c.id === i.customerId)?.name ?? "",
    }))
    .filter((d) => d.balance > 0)
    .sort((a, b) => b.balance - a.balance);
}

/** Completed jobs with no active invoice. */
export async function uninvoicedJobs() {
  const db = await read();
  const invoiced = new Set(db.invoices.filter((i) => !i.cancelled).map((i) => i.jobId));
  return db.jobs.filter((j) => j.status === "Completed" && !invoiced.has(j.id));
}

export const lowStock = async () => (await read()).equipment.filter((e) => stockStatus(e.quantity) !== "In stock");

/** Units and profit per item from invoices, at the prices actually charged. */
export async function soldEquipment() {
  const db = await read();
  const sold = new Map<string, { id: string; name: string; units: number; revenue: number; cost: number }>();
  for (const line of db.invoices.filter((i) => !i.cancelled).flatMap((i) => i.lines)) {
    if (!line.equipmentId) continue;
    const row = sold.get(line.equipmentId) ?? { id: line.equipmentId, name: line.description, units: 0, revenue: 0, cost: 0 };
    row.units += line.quantity;
    row.revenue = round2(row.revenue + line.quantity * line.unitPrice);
    row.cost = round2(row.cost + line.quantity * line.unitCost);
    sold.set(line.equipmentId, row);
  }
  return Array.from(sold.values(), (r) => ({ ...r, profit: round2(r.revenue - r.cost) })).sort((a, b) => b.profit - a.profit);
}
