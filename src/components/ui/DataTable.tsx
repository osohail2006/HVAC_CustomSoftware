import type { ReactNode } from "react";

/** Give a column `sort` to make it sortable inside RecordsTable. */
export type Column<T> = { header: string; cell: (row: T) => ReactNode; sort?: (row: T) => string | number; num?: boolean };
export type Sort = { header: string; desc: boolean };
type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  footer?: ReactNode[];
  empty?: string;
  sort?: Sort | null;
  onSort?: (header: string) => void;
  rowClass?: (row: T) => string | undefined;
  onRowClick?: (row: T) => void;
};

export default function DataTable<T>({ columns, rows, footer, empty = "Nothing here yet.", sort, onSort, rowClass, onRowClick }: Props<T>) {
  const cls = (c?: Column<T>) => (c?.num ? "num" : undefined);
  return (
    <table>
      <thead>
        <tr>
          {columns.map((c) => {
            const active = sort?.header === c.header;
            return (
              <th key={c.header} className={cls(c)} aria-sort={active ? (sort.desc ? "descending" : "ascending") : undefined}>
                {c.sort && onSort ? (
                  <button type="button" className="th-sort" onClick={() => onSort(c.header)}>
                    {c.header} <span aria-hidden="true">{active ? (sort.desc ? "↓" : "↑") : "↕"}</span>
                  </button>
                ) : c.header}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} className={rowClass?.(r)} onClick={onRowClick ? () => onRowClick(r) : undefined}>
            {columns.map((c) => <td key={c.header} className={cls(c)}>{c.cell(r)}</td>)}
          </tr>
        ))}
        {rows.length === 0 && <tr><td className="empty" colSpan={columns.length}>{empty}</td></tr>}
        {footer && rows.length > 0 && <tr>{footer.map((f, i) => <td key={i} className={cls(columns[i])}><b>{f}</b></td>)}</tr>}
      </tbody>
    </table>
  );
}
