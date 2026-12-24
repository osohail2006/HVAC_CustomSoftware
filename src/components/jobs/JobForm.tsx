"use client";
import Link from "next/link";
import { useState } from "react";
import { saveJob } from "@/actions/jobs";
import ActionForm from "@/components/forms/ActionForm";
import Field, { Options } from "@/components/forms/Field";
import { JOB_STATUSES, SERVICE_TYPES, type Job } from "@/types";

type Option = { id: string; name: string };
type Props = {
  customers: Option[];
  technicians: Option[];
  /** Names and counts only: this form is used by data entry, so no prices. */
  stock: (Option & { quantity: number })[];
  values: Partial<Job>;
  appointmentId?: string;
};

export default function JobForm({ customers, technicians, stock, values, appointmentId }: Props) {
  const [parts, setParts] = useState((values.parts ?? []).map((p) => ({ equipmentId: p.equipmentId, quantity: String(p.quantity) })));
  const change = (i: number, patch: Partial<(typeof parts)[number]>) => setParts(parts.map((p, n) => (n === i ? { ...p, ...patch } : p)));

  return (
    <ActionForm
      action={saveJob}
      submit={values.id ? "Save changes" : "Save job"}
      hidden={{ id: values.id ?? "", appointmentId: appointmentId ?? "", parts: JSON.stringify(parts) }}
    >
      <Field label="Customer">
        <select name="customerId" required defaultValue={values.customerId ?? ""}>
          <option value="" disabled>Choose a customer</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Technician">
        <select name="technicianId" required defaultValue={values.technicianId ?? ""}>
          <option value="" disabled>Choose a technician</option>
          {technicians.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>
      <Field label="Service provided"><input name="service" required maxLength={200} placeholder="e.g. Furnace repair" defaultValue={values.service} /></Field>
      <Field label="Service type"><select name="type" defaultValue={values.type}><Options values={SERVICE_TYPES} /></select></Field>
      <Field label="Date"><input name="date" type="date" required defaultValue={values.date} /></Field>
      <Field label="Status"><select name="status" defaultValue={values.status}><Options values={JOB_STATUSES} /></select></Field>
      <Field label="Service charge ($)" hint="Labour only, without equipment"><input name="charge" type="number" min="0" step="0.01" required defaultValue={values.charge} /></Field>

      <fieldset className="lines wide">
        <legend>Equipment used from stock</legend>
        {parts.map((p, i) => (
          <div className="line parts" key={i}>
            <select aria-label="Equipment" required value={p.equipmentId} onChange={(e) => change(i, { equipmentId: e.target.value })}>
              <option value="" disabled>Choose equipment</option>
              {stock.map((s) => <option key={s.id} value={s.id} disabled={!s.quantity}>{s.name} ({s.quantity} in stock)</option>)}
            </select>
            <input aria-label="Quantity" type="number" min="1" step="1" required value={p.quantity} onChange={(e) => change(i, { quantity: e.target.value })} />
            <button type="button" className="btn sm ghost" onClick={() => setParts(parts.filter((_, n) => n !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="btn sm ghost" onClick={() => setParts([...parts, { equipmentId: "", quantity: "1" }])}>+ Add equipment</button>
        <small>Stock goes down when the invoice is generated.</small>
      </fieldset>
      <Field label="Notes (optional)" wide><textarea name="notes" rows={3} maxLength={2000} defaultValue={values.notes} /></Field>
      {!values.id && !appointmentId && <p className="sub small wide">New customer? <Link className="link" href="/customers/new">Add them first</Link>.</p>}
    </ActionForm>
  );
}
