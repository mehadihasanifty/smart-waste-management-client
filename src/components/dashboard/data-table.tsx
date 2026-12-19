import type { ReactNode } from "react";

export type DataTableColumn<Row> = { key: string; label: string; render: (row: Row) => ReactNode; className?: string };

export function DataTable<Row extends { id: string }>({ rows, columns, label, emptyMessage }: {
  rows: Row[]; columns: DataTableColumn<Row>[]; label: string; emptyMessage: string;
}) {
  if (!rows.length) return <div className="dashboard-table-empty">{emptyMessage}</div>;
  return <div className="dashboard-table-scroll" role="region" aria-label={label} tabIndex={0}>
    <table className="dashboard-data-table"><caption className="sr-only">{label}</caption>
      <thead><tr>{columns.map((column) => <th key={column.key} scope="col" className={column.className}>{column.label}</th>)}</tr></thead>
      <tbody>{rows.map((row) => <tr key={row.id}>{columns.map((column) => <td key={column.key} className={column.className} data-label={column.label}>{column.render(row)}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}
