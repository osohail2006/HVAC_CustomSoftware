"use server";
import { run } from "@/server/action";
import { createExpense, deleteExpense } from "@/server/data/expenses";
import { date, number, oneOf, text } from "@/server/form";
import { EXPENSE_CATEGORIES, type FormState } from "@/types";

export async function addExpense(_: FormState, fd: FormData): Promise<FormState> {
  return run("finance", () =>
    createExpense({
      date: date(fd, "date", "Date"),
      category: oneOf(fd, "category", "Category", EXPENSE_CATEGORIES),
      description: text(fd, "description", "Description"),
      amount: number(fd, "amount", "Amount", { min: 0.01 }),
    }),
  );
}
export async function removeExpense(_: FormState, fd: FormData): Promise<FormState> {
  return run("finance", () => deleteExpense(text(fd, "id", "Expense")));
}
