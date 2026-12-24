const R = 40;
const C = 2 * Math.PI * R;
const GAP = 2; // small gap between segments, in path units

export default function ServiceMixDonut({ data }: { data: { label: string; jobs: number }[] }) {
  const total = data.reduce((s, d) => s + d.jobs, 0);
  let start = 0;
  const segs = data.map((d, i) => {
    const frac = total ? d.jobs / total : 0;
    const seg = { label: d.label, jobs: d.jobs, i: i + 1, frac, start };
    start += frac;
    return seg;
  });

  return (
    <div className="donut-wrap">
      <svg className="donut" viewBox="0 0 110 110" role="img" aria-label="Jobs by service type pie chart">
        <circle className="donut-bg" cx="55" cy="55" r={R} />
        {segs.map((s) => (
          <circle
            key={s.label}
            className={`donut-seg m${s.i}`}
            cx="55" cy="55" r={R} fill="none" strokeWidth="14"
            strokeDasharray={`${Math.max(s.frac * C - GAP, 0)} ${C}`}
            strokeDashoffset={-(s.start * C) - GAP / 2}
            transform="rotate(-90 55 55)"
          />
        ))}
        <text className="donut-num" x="55" y="55" textAnchor="middle">{total}</text>
        <text className="donut-lbl" x="55" y="68" textAnchor="middle">total jobs</text>
      </svg>
      <ul className="donut-legend">
        {segs.map((s) => (
          <li key={s.label}>
            <i className={`sw-seg m${s.i}`} />
            <span>{s.label}</span>
            <b>{s.jobs} jobs · {Math.round(s.frac * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
