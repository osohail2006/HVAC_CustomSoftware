import "server-only";
import { nextId, read, transaction } from "@/server/store";
import type { Expense } from "@/types";

export const listExpenses = async () => (await read()).expenses;
export const createExpense = (input: Omit<Expense, "id">) =>
  transaction((db) => {
    db.expenses.push({ id: nextId(db, "X"), ...input });
  });
export const deleteExpense = (id: string) =>
  transaction((db) => {
    db.expenses = db.expenses.filter((e) => e.id !== id);
  });
