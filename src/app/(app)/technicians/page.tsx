import { addTechnician, toggleTechnician } from "@/actions/technicians";
import ActionForm from "@/components/forms/ActionForm";
import Field from "@/components/forms/Field";
import PageHeader from "@/components/layout/PageHeader";
import DataTable from "@/components/ui/DataTable";
import StatusPill from "@/components/ui/StatusPill";
import { formatDateTime, today as getToday } from "@/lib/dates";
import { holdsSlot } from "@/lib/schedule";
import { requirePage } from "@/server/auth";
import { listAppointments } from "@/server/data/appointments";
import { listJobs } from "@/server/data/jobs";
import { listTechnicians } from "@/server/data/technicians";
import { SERVICE_TYPES } from "@/types";

export default async function TechniciansPage() {
  await requirePage("manage");
  const today = getToday();
  const [technicians, appointments, jobs] = await Promise.all([listTechnicians(), listAppointments(), listJobs()]);
  const upcoming = appointments.filter((a) => a.start >= today && holdsSlot(a)).sort((a, b) => a.start.localeCompare(b.start));
  return (
    <>
      <PageHeader eyebrow="TEAM" title="Technicians" subtitle="Who does which services, and what they have coming up." />
      <div className="row2">
        <div className="cd">
          <DataTable rows={technicians} columns={[
            { header: "Technician", cell: (t) => <b>{t.name}</b> },
            { header: "Phone", cell: (t) => t.phone || "—" },
            { header: "Services", cell: (t) => t.services.join(", ") },
            { header: "Next appointment", cell: (t) => { const next = upcoming.find((a) => a.technicianId === t.id); return next ? formatDateTime(next.start) : "—"; } },
            { header: "Jobs done", cell: (t) => jobs.filter((j) => j.technicianId === t.id && j.status === "Completed").length, num: true },
            { header: "Status", cell: (t) => <StatusPill status={t.active ? "Active" : "Inactive"} /> },
            { header: "Action", cell: (t) => <ActionForm action={toggleTechnician} submit={t.active ? "Deactivate" : "Activate"} className="inline" buttonClass="link-btn" hidden={{ id: t.id, active: t.active ? "no" : "yes" }} /> },
          ]} />
          <p className="sub small table-foot">Inactive technicians keep their history but can&apos;t be booked.</p>
        </div>
        <div className="cd side">
          <h3>Add technician</h3>
          <ActionForm action={addTechnician} submit="Add technician">
            <Field label="Name"><input name="name" required maxLength={200} /></Field>
            <Field label="Phone (optional)"><input name="phone" type="tel" maxLength={40} /></Field>
            <fieldset className="lines wide">
              <legend>Services</legend>
              <div className="checks">{SERVICE_TYPES.map((s) => <label key={s}><input type="checkbox" name="services" value={s} /> {s}</label>)}</div>
            </fieldset>
          </ActionForm>
        </div>
      </div>
    </>
  );
}
