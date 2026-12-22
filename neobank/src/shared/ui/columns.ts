import type { ReactNode } from 'react';

/** Values a column can sort by without help: compared with < and >. */
export type Sortable = string | number | bigint;

/** The keys of Row whose values are sortable, e.g. 'bookedAt' | 'description'. */
export type SortableKey<Row> = {
  [K in keyof Row]-?: Row[K] extends Sortable ? K : never;
}[keyof Row];

/** A column bound to one field: `cell` receives that field's own type. */
export type FieldColumn<Row, K extends keyof Row = keyof Row> = K extends keyof Row
  ? {
      readonly key: K;
      readonly header: string;
      readonly cell?: (value: Row[K], row: Row) => ReactNode;
      readonly align?: 'start' | 'end';
      /** Allowed only where the value is sortable: `true` on a Money field does not compile. */
      readonly sortable?: Row[K] extends Sortable ? boolean : never;
    }
  : never;

/** A computed column (e.g. actions): an id outside Row's keys, and a row renderer. */
export interface DisplayColumn<Row> {
  readonly key: `display:${string}`;
  readonly header: string;
  readonly cell: (row: Row) => ReactNode;
  readonly align?: 'start' | 'end';
  readonly hideHeader?: boolean;
}

export type Column<Row> = FieldColumn<Row> | DisplayColumn<Row>;

export interface SortState<Row> {
  readonly key: SortableKey<Row>;
  readonly direction: 'asc' | 'desc';
}

export function isDisplayColumn<Row>(column: Column<Row>): column is DisplayColumn<Row> {
  return typeof column.key === 'string' && column.key.startsWith('display:');
}

export function sortRows<Row>(
  rows: readonly Row[],
  sort: SortState<Row> | undefined,
): readonly Row[] {
  if (!sort) return rows;
  const factor = sort.direction === 'asc' ? 1 : -1;
  return rows.toSorted((a, b) => {
    // SortableKey guarantees these are string | number | bigint.
    const left = a[sort.key] as Sortable;
    const right = b[sort.key] as Sortable;
    if (typeof left === 'string' && typeof right === 'string') {
      return left.localeCompare(right) * factor;
    }
    return (left < right ? -1 : left > right ? 1 : 0) * factor;
  });
}
