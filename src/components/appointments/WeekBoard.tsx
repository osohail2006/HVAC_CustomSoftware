import Link from "next/link";
import { addDays, formatDay, formatRange, formatTime } from "@/lib/dates";
import { toneFor } from "@/lib/status";
import type { AppointmentRow } from "@/components/appointments/AppointmentsView";

export default function WeekBoard({ from, today, appointments }: { from: string; today: string; appointments: AppointmentRow[] }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  return (
    <div className="cd">
      <div className="cd-head">
        <h3>{formatRange(from, days[6])}</h3>
        <div className="btn-row">
          <Link className="btn sm ghost" href={`/appointments?week=${addDays(from, -7)}`}>← Previous</Link>
          <Link className="btn sm ghost" href="/appointments">This week</Link>
          <Link className="btn sm ghost" href={`/appointments?week=${addDays(from, 7)}`}>Next →</Link>
        </div>
      </div>
      <div className="week">
        {days.map((day) => (
          <div key={day} className={`day${day === today ? " now" : ""}`}>
            <Link className="day-head" href={`/appointments/new?date=${day}`} title="Book on this day">{formatDay(day)} <span aria-hidden="true">+</span></Link>
            {appointments.filter((a) => a.start.startsWith(day)).sort((a, b) => a.start.localeCompare(b.start)).map((a) => (
              <Link key={a.id} href={`/appointments/${a.id}/edit`} className={`slot pill-${toneFor(a.status)}`} title={a.status}>
                <b>{formatTime(a.start)}</b>
                <span>{a.customer}</span>
                <small>{a.service} · {a.technician}{a.status === "Cancelled" && " · Cancelled"}</small>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
