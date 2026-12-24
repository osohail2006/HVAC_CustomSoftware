import Link from "next/link";
import SearchBox from "@/components/overview/SearchBox";

export type Alert = { text: string; href: string };
export default function TopBar({ title, alerts = [], query }: { title: string; alerts?: Alert[]; query?: string }) {
  return (
    <div className="topbar">
      <div className="crumb"><span>Workspace</span> / <b>{title}</b></div>
      <div className="topbar-right">
        <SearchBox defaultValue={query} />
        <details className="alerts">
          <summary className="bell" aria-label={`Notifications (${alerts.length})`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a5 5 0 0 0-5 5v4l-2 2v1h14v-1l-2-2V9a5 5 0 0 0-5-5ZM10 19a2 2 0 0 0 4 0" /></svg>
            {alerts.length > 0 && <i>{alerts.length}</i>}
          </summary>
          <div className="alerts-list">
            {alerts.map((a) => <Link key={a.text} href={a.href}>{a.text}</Link>)}
            {alerts.length === 0 && <p>Nothing needs attention.</p>}
          </div>
        </details>
      </div>
    </div>
  );
}
