import type { ReactNode } from 'react';

export interface Column<Row> {
  id: string;
  header: ReactNode;
  /** Render prop: how to show this column for one row. */
  cell: (row: Row) => ReactNode;
  align?: 'start' | 'end';
  /** Visually hide the header text (still read by screen readers), e.g. "Actions". */
  hideHeader?: boolean;
  /** For sortable tables: the column's current sort, exposed as aria-sort. */
  sortDirection?: 'ascending' | 'descending' | 'none';
}

interface DataTableProps<Row> {
  caption: string;
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  getRowId: (row: Row) => string;
  /** Shown instead of the table body when there are no rows. */
  empty?: ReactNode;
  /** Row spacing; pages pass the user's preference. */
  density?: 'comfortable' | 'compact';
}

/**
 * A generic, presentational table. It knows nothing about users or roles:
 * callers describe columns, and each column's `cell` render prop decides how
 * a row's data appears. TypeScript infers `Row` from `rows`, so every `cell`
 * function is fully typed.
 */
export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowId,
  empty,
  density = 'comfortable',
}: DataTableProps<Row>) {
  const cellPadding = density === 'compact' ? 'px-3 py-1.5' : 'px-4 py-3';
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                aria-sort={column.sortDirection}
                className={`px-4 py-3 font-medium ${column.align === 'end' ? 'text-right' : ''}`}
              >
                {column.hideHeader ? (
                  <span className="sr-only">{column.header}</span>
                ) : (
                  column.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500">
                {empty ?? 'Nothing to show.'}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={getRowId(row)}>
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={`${cellPadding} ${column.align === 'end' ? 'text-right' : ''}`}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
