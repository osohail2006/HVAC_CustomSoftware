import type { ReactNode } from "react";

type Props = { label: string; value: string; note?: string; delta?: string; down?: boolean; icon?: ReactNode; white?: boolean; children?: ReactNode };

export default function KpiCard({ label, value, note, delta, down, icon, white, children }: Props) {
  return (
    <div className={`k${white ? " w" : ""}`}>
      <div className="k-top">
        <span>{label}</span>
        {icon}
      </div>
      <b>{value}</b>
      {delta && <div><em className={`k-delta${down ? " down" : ""}`}>{delta}</em></div>}
      {note && <i>{note}</i>}
      {children}
    </div>
  );
}
