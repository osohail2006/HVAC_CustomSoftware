"use client";
import Link from "next/link";
import RecordsTable from "@/components/ui/RecordsTable";
import StatusPill from "@/components/ui/StatusPill";
import { formatDateTime } from "@/lib/dates";
import { APPOINTMENT_STATUSES } from "@/types";

export type AppointmentRow = { id: string; customer: string; service: string; technician: string; start: string; status: string; jobId: string | null; calendarUrl: string };

export default function AppointmentsView({ appointments }: { appointments: AppointmentRow[] }) {
  return (
    <RecordsTable
      rows={appointments}
      search={(a) => `${a.id} ${a.customer} ${a.service} ${a.technician}`}
      placeholder="Search customer, service or technician"
      pills={{ options: APPOINTMENT_STATUSES, value: (a) => a.status }}
      selects={[{ label: "Technician", value: (a) => a.technician }]}
      initialSort={{ header: "Date & time", desc: true }}
      columns={[
        { header: "ID", cell: (a) => <Link className="link" href={`/appointments/${a.id}/edit`}>{a.id}</Link>, sort: (a) => a.id },
        { header: "Customer", cell: (a) => <b>{a.customer}</b>, sort: (a) => a.customer },
        { header: "Service", cell: (a) => a.service, sort: (a) => a.service },
        { header: "Technician", cell: (a) => a.technician, sort: (a) => a.technician },
        { header: "Date & time", cell: (a) => formatDateTime(a.start), sort: (a) => a.start },
        { header: "Status", cell: (a) => <StatusPill status={a.status} />, sort: (a) => a.status },
        { header: "Job", cell: (a) => a.jobId ? <Link className="link" href={`/jobs/${a.jobId}`}>{a.jobId}</Link> : a.status === "Cancelled" ? "—" : <Link className="link" href={`/jobs/new?appointment=${a.id}`}>Create job</Link> },
        { header: "Google Calendar", cell: (a) => a.status === "Cancelled" ? "—" : <a className="link" href={a.calendarUrl} target="_blank" rel="noreferrer">Add ↗</a> },
      ]}
    />
  );
}
