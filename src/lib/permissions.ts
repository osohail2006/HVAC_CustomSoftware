import type { Role } from "@/types";

/**
 * records - view and enter customers, jobs and appointments; view stock counts
 * finance - revenue, expenses, invoices, payments, buy/sell prices, profit
 * manage  - change stock and technicians
 */
export type Permission = "records" | "finance" | "manage";

const granted: Record<Role, Permission[]> = {
  admin: ["records", "finance", "manage"],
  data_entry: ["records"],
};

export const roleLabel: Record<Role, string> = { admin: "Administrator", data_entry: "Data entry" };
export const can = (role: Role, permission: Permission) => granted[role].includes(permission);
