import { addExpense, removeExpense } from "@/actions/expenses";
import ActionForm from "@/components/forms/ActionForm";
import Field, { Options } from "@/components/forms/Field";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/ui/DataTable";
import KpiCard from "@/components/ui/KpiCard";
import { formatDate, formatMonth, monthEnd, monthStart, today as getToday } from "@/lib/dates";
import { money, plural } from "@/lib/format";
import { requirePage } from "@/server/auth";
import { listExpenses } from "@/server/data/expenses";
import { periodSummary } from "@/server/data/reports";
import { EXPENSE_CATEGORIES } from "@/types";

export default async function ExpensesPage() {
  await requirePage("finance");
  const today = getToday();
  const [expenses, month] = await Promise.all([listExpenses(), periodSummary(monthStart(today), monthEnd(today))]);
  const rows = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHeader eyebrow="MONEY OUT" title="Expenses" subtitle="Wages, rent, fuel and other running costs." />
      <div className="kp">
        <KpiCard label={`Running costs, ${formatMonth(today)}`} value={money(month.running)} note="Recorded on this page" />
        <KpiCard label="Cost of equipment sold" value={money(month.equipmentCost)} note="Added automatically from invoices" />
        <KpiCard white label="Total expenses" value={money(month.expenses)} note="Used on the overview" />
      </div>
      <div className="row2">
        <div className="cd">
          <h3>{plural(rows.length, "expense")}</h3>
          <DataTable rows={rows} columns={[
            { header: "Date", cell: (e) => formatDate(e.date) },
            { header: "Category", cell: (e) => e.category },
            { header: "Description", cell: (e) => <b>{e.description}</b> },
            { header: "Amount", cell: (e) => money(e.amount), num: true },
            { header: "Action", cell: (e) => <ActionForm key={e.id} action={removeExpense} submit="Delete" className="inline" buttonClass="link-btn" hidden={{ id: e.id }} confirm={`Delete "${e.description}" (${money(e.amount)})?`} /> },
          ]} />
        </div>
        <div className="cd side">
          <h3>Add expense</h3>
          <p className="sub small">Don&apos;t add stock purchases here. They count when the item is sold.</p>
          <ActionForm action={addExpense} submit="Add expense">
            <Field label="Date"><input name="date" type="date" required defaultValue={today} /></Field>
            <Field label="Amount ($)"><input name="amount" type="number" min="0.01" step="0.01" required /></Field>
            <Field label="Category" wide><select name="category"><Options values={EXPENSE_CATEGORIES} /></select></Field>
            <Field label="Description" wide><input name="description" required maxLength={200} /></Field>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
