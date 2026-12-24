"use client";
import { useState } from "react";
import { generateInvoice } from "@/actions/invoices";
import ActionForm from "@/components/forms/ActionForm";
import Field from "@/components/forms/Field";
import { lineTotals, round2 } from "@/lib/billing";
import { money } from "@/lib/format";
import type { Equipment } from "@/types";

type Line = { equipmentId: string | null; description: string; quantity: string; unitPrice: string };
type Props = {
  jobId: string;
  equipment: Equipment[];
  initialLines: { equipmentId: string | null; description: string; quantity: number; unitPrice: number }[];
  issueDate: string;
  dueDate: string;
  taxRate: number;
};

export default function InvoiceForm({ jobId, equipment, initialLines, issueDate, dueDate, taxRate }: Props) {
  const [lines, setLines] = useState<Line[]>(initialLines.map((l) => ({ ...l, quantity: String(l.quantity), unitPrice: String(l.unitPrice) })));
  const [tax, setTax] = useState(String(taxRate));
  const change = (i: number, patch: Partial<Line>) => setLines(lines.map((l, n) => (n === i ? { ...l, ...patch } : l)));
  const pick = (i: number, id: string) => {
    const item = equipment.find((e) => e.id === id);
    if (item) change(i, { equipmentId: id, description: item.name, unitPrice: String(item.sellPrice) });
  };

  const numeric = lines.map((l) => ({ quantity: Number(l.quantity) || 0, unitPrice: Number(l.unitPrice) || 0 }));
  const totals = lineTotals(numeric, Number(tax) || 0);
  const cost = lines.reduce((s, l, i) => s + (equipment.find((e) => e.id === l.equipmentId)?.buyPrice ?? 0) * numeric[i].quantity, 0);

  return (
    <ActionForm action={generateInvoice} submit="Generate invoice" disabled={!lines.length} hidden={{ jobId, lines: JSON.stringify(lines) }}>
      <Field label="Issue date"><input name="issueDate" type="date" required defaultValue={issueDate} /></Field>
      <Field label="Due date"><input name="dueDate" type="date" required defaultValue={dueDate} /></Field>
      <fieldset className="lines wide">
        <legend>Invoice lines</legend>
        <div className="line head"><span>Item</span><span>Qty</span><span>Unit price</span><span>Amount</span><span /></div>
        {lines.map((l, i) => {
          const item = equipment.find((e) => e.id === l.equipmentId);
          return (
            <div key={i}>
              <div className="line">
                {l.equipmentId === null ? (
                  <input aria-label="Description" required maxLength={200} placeholder="Labour or other charge" value={l.description} onChange={(e) => change(i, { description: e.target.value })} />
                ) : (
                  <select aria-label="Equipment" required value={l.equipmentId} onChange={(e) => pick(i, e.target.value)}>
                    <option value="" disabled>Choose equipment</option>
                    {equipment.map((e) => <option key={e.id} value={e.id} disabled={!e.quantity}>{e.name} ({e.quantity} in stock)</option>)}
                  </select>
                )}
                <input aria-label="Quantity" type="number" min="1" step="1" required value={l.quantity} onChange={(e) => change(i, { quantity: e.target.value })} />
                <input aria-label="Unit price" type="number" min="0" step="0.01" required value={l.unitPrice} onChange={(e) => change(i, { unitPrice: e.target.value })} />
                <b className="num">{money(round2(numeric[i].quantity * numeric[i].unitPrice))}</b>
                <button type="button" className="btn sm ghost" onClick={() => setLines(lines.filter((_, n) => n !== i))}>Remove</button>
              </div>
              {item && (
                <small className={numeric[i].quantity > item.quantity || numeric[i].unitPrice < item.buyPrice ? "bad" : undefined}>
                  Bought at {money(item.buyPrice)} · {money(round2(numeric[i].unitPrice - item.buyPrice))} margin each
                  {numeric[i].quantity > item.quantity && ` · only ${item.quantity} in stock`}
                </small>
              )}
            </div>
          );
        })}
        <div className="btn-row">
          <button type="button" className="btn sm ghost" onClick={() => setLines([...lines, { equipmentId: "", description: "", quantity: "1", unitPrice: "0" }])}>+ Equipment from stock</button>
          <button type="button" className="btn sm ghost" onClick={() => setLines([...lines, { equipmentId: null, description: "", quantity: "1", unitPrice: "0" }])}>+ Labour / other</button>
        </div>
      </fieldset>
      <Field label="Tax rate (%)"><input name="taxRate" type="number" min="0" max="100" step="0.01" required value={tax} onChange={(e) => setTax(e.target.value)} /></Field>
      <div className="totals">
        <div className="d-row"><span>Subtotal</span><b>{money(totals.subtotal)}</b></div>
        <div className="d-row"><span>Tax</span><b>{money(totals.tax)}</b></div>
        <div className="d-row total"><span>Total</span><b>{money(totals.total)}</b></div>
        <div className="d-row"><span>Your profit (not shown on invoice)</span><b className="good">{money(round2(totals.subtotal - cost))}</b></div>
      </div>
    </ActionForm>
  );
}
