import AppointmentForm from "@/components/appointments/AppointmentForm";
import { appointmentFormOptions } from "@/components/appointments/appointmentFormOptions";
import PageHeader from "@/components/layout/PageHeader";
import { isDate, today } from "@/lib/dates";
import { requirePage } from "@/server/auth";

export default async function NewAppointmentPage({ searchParams }: { searchParams: { customer?: string; date?: string } }) {
  await requirePage("records");
  const date = searchParams.date && isDate(searchParams.date) ? searchParams.date : today();
  return (
    <>
      <PageHeader eyebrow="APPOINTMENTS" title="New appointment" subtitle="Pick a time to see which technicians are free." />
      <div className="cd narrow"><AppointmentForm {...await appointmentFormOptions()} values={{ customerId: searchParams.customer, start: `${date}T09:00` }} /></div>
    </>
  );
}
