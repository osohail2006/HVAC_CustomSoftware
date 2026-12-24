// Maps every status label used in the app to a pill colour (see .pill-* in globals.css).
import { business } from "@/config/business";

export type Tone = "g" | "a" | "r" | "b" | "n";
const tones: Record<string, Tone> = {
  Completed: "g", Confirmed: "g", "In stock": "g", Paid: "g", Active: "g",
  Pending: "a", Scheduled: "a", "Low stock": "a", Unpaid: "a", "Not invoiced": "a",
  "In progress": "b", "Partly paid": "b",
  Overdue: "r", "Out of stock": "r",
  Cancelled: "n", Inactive: "n",
};
export const toneFor = (status: string): Tone => tones[status] ?? "n";
export const stockStatus = (qty: number) => (qty === 0 ? "Out of stock" : qty <= business.lowStockAt ? "Low stock" : "In stock");
