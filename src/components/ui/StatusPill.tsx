import { toneFor } from "@/lib/status";
export default function StatusPill({ status }: { status: string }) {
  return <span className={`pill pill-${toneFor(status)}`}>{status}</span>;
}
