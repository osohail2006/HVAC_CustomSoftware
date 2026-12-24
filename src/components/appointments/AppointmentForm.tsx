"use client";
import { useState } from "react";
import { saveAppointment } from "@/actions/appointments";
import ActionForm from "@/components/forms/ActionForm";
import Field, { Options } from "@/components/forms/Field";
import { addMinutes, formatTime, isDateTime } from "@/lib/dates";
import { findClash, type Slot } from "@/lib/schedule";
import { APPOINTMENT_STATUSES, SERVICE_TYPES, type Appointment, type ServiceType, type Technician } from "@/types";

type Props = {
  customers: { id: string; name: string }[];
  technicians: Pick<Technician, "id" | "name" | "services">[];
  /** Times already booked, used to show who is free. The server checks again on save. */
  booked: Slot[];
  values: Partial<Appointment> & { start: string };
};
const DURATIONS = [30, 60, 90, 120, 180, 240, 360, 480];

export default function AppointmentForm({ customers, technicians, booked, values }: Props) {
  const [date, setDate] = useState(values.start.slice(0, 10));
  const [time, setTime] = useState(values.start.slice(11, 16));
  const [minutes, setMinutes] = useState(values.minutes ?? 60);
  const [type, setType] = useState<ServiceType>(values.type ?? "Repair");
  const [technicianId, setTechnicianId] = useState(values.technicianId ?? "");

  const start = `${date}T${time}`;
  const people = technicians
    .map((t) => ({ ...t, clash: isDateTime(start) ? findClash(booked, t.id, start, minutes, values.id) : undefined, trained: t.services.includes(type) }))
    .sort((a, b) => Number(!!a.clash) - Number(!!b.clash) || Number(b.trained) - Number(a.trained));

  return (
    <ActionForm action={saveAppointment} submit={values.id ? "Save changes" : "Book appointment"} hidden={{ id: values.id ?? "", technicianId }}>
      <Field label="Customer">
        <select name="customerId" required defaultValue={values.customerId ?? ""}>
          <option value="" disabled>Choose a customer</option>
          {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Status"><select name="status" defaultValue={values.status ?? "Confirmed"}><Options values={APPOINTMENT_STATUSES} /></select></Field>
      <Field label="Service needed"><input name="service" required maxLength={200} placeholder="e.g. AC repair" defaultValue={values.service} /></Field>
      <Field label="Service type"><select name="type" value={type} onChange={(e) => setType(e.target.value as ServiceType)}><Options values={SERVICE_TYPES} /></select></Field>
      <Field label="Date"><input name="date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <div className="two">
        <Field label="Time"><input name="time" type="time" required value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        <Field label="Duration">
          <select name="minutes" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
            {DURATIONS.map((m) => <option key={m} value={m}>{m < 60 ? `${m} min` : `${m / 60} h`}</option>)}
          </select>
        </Field>
      </div>
      <fieldset className="lines wide">
        <legend>Technician</legend>
        <div className="techs">
          {people.map((t) => (
            <label key={t.id} className={`tech${t.clash ? " busy" : ""}${technicianId === t.id ? " on" : ""}`}>
              <input type="radio" name="technicianChoice" value={t.id} required checked={technicianId === t.id} disabled={!!t.clash && technicianId !== t.id} onChange={() => setTechnicianId(t.id)} />
              <span>
                <b>{t.name}</b>
                <small className={t.clash ? "bad" : t.trained ? "good" : undefined}>
                  {t.clash ? `Busy ${formatTime(t.clash.start)} – ${formatTime(addMinutes(t.clash.start, t.clash.minutes))}` : t.trained ? "Available" : `Available · doesn't usually do ${type.toLowerCase()}`}
                </small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Notes (optional)" wide><textarea name="notes" rows={3} maxLength={2000} defaultValue={values.notes} /></Field>
    </ActionForm>
  );
}
