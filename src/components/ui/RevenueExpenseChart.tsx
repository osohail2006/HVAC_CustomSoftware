"use client";
import { useState } from "react";
import { formatMonth } from "@/lib/dates";
import { money } from "@/lib/format";

export type MonthPoint = { month: string; revenue: number; expenses: number };

const W = 640, H = 236, L = 50, R = 628, T = 12, B = 186;
const BAR = 18, TIP = 124;

/** A round step giving about four gridlines. */
function niceStep(span: number) {
  const raw = Math.max(span, 1) / 4;
  const unit = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].find((m) => m * unit >= raw)! * unit;
}
const short = (n: number) => `${n < 0 ? "-" : ""}$${Math.abs(n) >= 1000 ? `${Math.abs(n) / 1000}K` : Math.abs(n)}`;

export default function RevenueExpenseChart({ data }: { data: MonthPoint[] }) {
  const [active, setActive] = useState(data.length - 1);
  const net = data.map((d) => d.revenue - d.expenses);
  const top = Math.max(...data.flatMap((d) => [d.revenue, d.expenses]), 1);
  const bottom = Math.min(0, ...net);
  const step = niceStep(top - bottom);
  const lo = Math.floor(bottom / step) * step;
  const hi = Math.ceil(top / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);

  const y = (v: number) => B - ((v - lo) / (hi - lo)) * (B - T);
  const group = (R - L) / data.length;
  const cx = (i: number) => L + group * i + group / 2;
  const d = data[active];
  const tipX = active < data.length / 2 ? cx(active) + 30 : cx(active) - TIP - 30;

  return (
    <svg className="rc" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Revenue and expenses by month. ${data.map((m) => `${formatMonth(m.month)}: revenue ${money(m.revenue)}, expenses ${money(m.expenses)}`).join("; ")}`}>
      <rect className="rc-highlight" x={cx(active) - group / 2 + 8} y={T} width={group - 16} height={B - T} rx={4} />
      {ticks.map((t) => (
        <g key={t}>
          <line className="rc-grid" x1={L} x2={R} y1={y(t)} y2={y(t)} />
          <text className="rc-axis" x={L - 8} y={y(t) + 4} textAnchor="end">{short(t)}</text>
        </g>
      ))}
      {data.map((m, i) => (
        <g key={m.month}>
          <rect className="rc-bar-a" x={cx(i) - BAR - 1} y={y(m.revenue)} width={BAR} height={y(0) - y(m.revenue)} rx={2} />
          <rect className="rc-bar-b" x={cx(i) + 1} y={y(m.expenses)} width={BAR} height={y(0) - y(m.expenses)} rx={2} />
          <text className="rc-axis" x={cx(i)} y={B + 18} textAnchor="middle">{formatMonth(m.month)}</text>
        </g>
      ))}
      <polyline className="rc-net" points={net.map((v, i) => `${cx(i)},${y(v)}`).join(" ")} />
      {net.map((v, i) => <circle key={i} className="rc-dot" cx={cx(i)} cy={y(v)} r={2.5} />)}
      <g className="rc-tip">
        <rect x={tipX} y={T + 4} width={TIP} height={68} rx={6} />
        <text x={tipX + 10} y={T + 20}>{formatMonth(d.month)}</text>
        <text x={tipX + 10} y={T + 35}>{money(d.revenue)} revenue</text>
        <text x={tipX + 10} y={T + 49}>{money(d.expenses)} expenses</text>
        <text x={tipX + 10} y={T + 63}>{money(net[active])} net</text>
      </g>
      {data.map((m, i) => (
        <rect key={m.month} x={L + group * i} y={T} width={group} height={B - T + 24} fill="transparent" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)} />
      ))}
    </svg>
  );
}
