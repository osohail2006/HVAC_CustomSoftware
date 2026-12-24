import type { ReactNode } from "react";

/** Label above an input. `wide` spans the whole form. */
export default function Field({ label, hint, wide, children }: { label: string; hint?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`field${wide ? " wide" : ""}`}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function Options({ values }: { values: readonly string[] }) {
  return <>{values.map((v) => <option key={v}>{v}</option>)}</>;
}
