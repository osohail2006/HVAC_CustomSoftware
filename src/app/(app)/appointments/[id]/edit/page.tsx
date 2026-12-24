import Link from "next/link";
import { notFound } from "next/navigation";
import AppointmentForm from "@/components/appointments/AppointmentForm";
import { appointmentFormOptions } from "@/components/appointments/appointmentFormOptions";
import PageHeader from "@/components/layout/PageHeader";
import { formatDateTime } from "@/lib/dates";
import { requirePage } from "@/server/auth";
import { getAppointment } from "@/server/data/appointments";

export default async function EditAppointmentPage({ params }: { params: { id: string } }) {
  await requirePage("records");
  const appointment = await getAppointment(params.id);
  if (!appointment) notFound();
  return (
    <>
      <PageHeader eyebrow="APPOINTMENTS" title={`Appointment ${appointment.id}`} subtitle={formatDateTime(appointment.start)}>
        {appointment.jobId ? <Link className="btn ghost" href={`/jobs/${appointment.jobId}`}>View job {appointment.jobId}</Link>
          : appointment.status !== "Cancelled" && <Link className="btn ghost" href={`/jobs/new?appointment=${appointment.id}`}>Create job</Link>}
      </PageHeader>
      <div className="cd narrow"><AppointmentForm {...await appointmentFormOptions(appointment.technicianId)} values={appointment} /></div>
    </>
  );
}
