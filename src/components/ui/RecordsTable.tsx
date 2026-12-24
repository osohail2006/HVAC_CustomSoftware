"use client";
import { useMemo, useState } from "react";
import DataTable, { type Column, type Sort } from "@/components/ui/DataTable";

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  search: (row: T) => string;
  placeholder: string;
  /** Buttons above the table, one per option plus "All". */
  pills?: { options: readonly string[]; value: (row: T) => string; initial?: string };
  /** Extra dropdown filters; options come from the rows. */
  selects?: { label: string; value: (row: T) => string }[];
  initialSort?: Sort;
  rowClass?: (row: T) => string | undefined;
  onRowClick?: (row: T) => void;
};

/** Searchable, filterable, sortable table used by every list page. */
export default function RecordsTable<T>({ rows, columns, search, placeholder, pills, selects = [], initialSort, rowClass, onRowClick }: Props<T>) {
  const [query, setQuery] = useState("");
  const [pill, setPill] = useState(pills?.initial ?? "All");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [sort, setSort] = useState<Sort | null>(initialSort ?? null);

  const q = query.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!pills || pill === "All" || pills.value(r) === pill) &&
      selects.every((s) => !chosen[s.label] || s.value(r) === chosen[s.label]) &&
      (!q || search(r).toLowerCase().includes(q)),
  );
  const by = sort && columns.find((c) => c.header === sort.header)?.sort;
  if (by) {
    shown.sort((a, b) => {
      const x = by(a), y = by(b);
      const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return sort.desc ? -order : order;
    });
  }
  const options = useMemo(() => selects.map((s) => Array.from(new Set(rows.map(s.value))).sort()), [rows]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="cust-tools">
        <input className="cust-search" type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={(e) => setQuery(e.target.value)} />
        {pills && ["All", ...pills.options].map((p) => (
          <button key={p} type="button" aria-pressed={pill === p} className={`cust-pill${pill === p ? " on" : ""}`} onClick={() => setPill(p)}>
            {p === "All" ? `All ${rows.length}` : p}
          </button>
        ))}
        {selects.map((s, i) => (
          <select key={s.label} className="cust-pill" aria-label={s.label} value={chosen[s.label] ?? ""} onChange={(e) => setChosen({ ...chosen, [s.label]: e.target.value })}>
            <option value="">{s.label}: all</option>
            {options[i].map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
      </div>
      <DataTable
        rows={shown}
        columns={columns}
        sort={sort}
        onSort={(header) => setSort((s) => ({ header, desc: s?.header === header ? !s.desc : false }))}
        rowClass={rowClass}
        onRowClick={onRowClick}
        empty={rows.length ? "Nothing matches your search." : "Nothing here yet."}
      />
      <p className="sub small table-foot">Showing {shown.length} of {rows.length}</p>
    </>
  );
}
