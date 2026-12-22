import type { ReactNode } from 'react';
import {
  isDisplayColumn,
  sortRows,
  type Column,
  type SortableKey,
  type SortState,
} from '@/shared/ui/columns';

interface DataTableProps<Row> {
  caption: string;
  rows: readonly Row[];
  columns: readonly Column<Row>[];
  getRowId: (row: Row) => string;
  empty?: ReactNode;
  sort?: SortState<Row>;
  onSortChange?: (sort: SortState<Row>) => void;
}

/**
 * A generic table: Row is inferred from `rows`, and every column is checked
 * against it. A key that is not a field of Row, a `cell` that treats a value
 * as the wrong type, or `sortable` on a non-sortable field fails to compile.
 */
export function DataTable<Row>({
  caption,
  rows,
  columns,
  getRowId,
  empty = 'Nothing to show.',
  sort,
  onSortChange,
}: DataTableProps<Row>) {
  const visible = sortRows(rows, sort);

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
          <tr>
            {columns.map((column) => {
              const align = column.align === 'end' ? 'text-right' : '';
              if (isDisplayColumn(column) || column.sortable !== true || !onSortChange) {
                const hidden = isDisplayColumn(column) && column.hideHeader === true;
                return (
                  <th
                    key={String(column.key)}
                    scope="col"
                    className={`px-4 py-3 font-medium ${align}`}
                  >
                    {hidden ? <span className="sr-only">{column.header}</span> : column.header}
                  </th>
                );
              }
              const key = column.key as SortableKey<Row>;
              const active = sort?.key === key;
              const next = active && sort.direction === 'asc' ? 'desc' : 'asc';
              return (
                <th
                  key={String(column.key)}
                  scope="col"
                  aria-sort={
                    active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
                  }
                  className={`px-4 py-3 font-medium ${align}`}
                >
                  <button
                    type="button"
                    className="uppercase hover:text-slate-900"
                    onClick={() => {
                      onSortChange({ key, direction: next });
                    }}
                  >
                    {column.header}
                    <span aria-hidden="true">
                      {active ? (sort.direction === 'asc' ? ' ▲' : ' ▼') : ''}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {visible.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-slate-500">
                {empty}
              </td>
            </tr>
          ) : (
            visible.map((row) => (
              <tr key={getRowId(row)}>
                {columns.map((column) => (
                  <td
                    key={String(column.key)}
                    className={`px-4 py-3 ${column.align === 'end' ? 'text-right tabular-nums' : ''}`}
                  >
                    {renderCell(column, row)}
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

/** One field column, seen without distributing over the keys. */
interface AnyFieldColumn<Row> {
  key: keyof Row;
  cell?: (value: Row[keyof Row], row: Row) => ReactNode;
}

function renderCell<Row>(column: Column<Row>, row: Row): ReactNode {
  if (isDisplayColumn(column)) return column.cell(row);
  // "Correlated union": FieldColumn<Row> is a union with one member per key,
  // and TypeScript cannot tell that `cell`'s parameter and `row[key]` come
  // from the SAME member (microsoft/TypeScript#30581). Callers are fully
  // checked by the column types; here, one cast states what the types ensure.
  const field = column as AnyFieldColumn<Row>;
  const value = row[field.key];
  if (field.cell) return field.cell(value, row);
  // Without a renderer, only primitives are shown as text.
  return typeof value === 'string' || typeof value === 'number' ? value : null;
}
