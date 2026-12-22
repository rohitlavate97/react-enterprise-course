import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { parseMoney, type Money } from '@/domain/money';
import type { Column, SortableKey, SortState } from '@/shared/ui/columns';
import { DataTable } from '@/shared/ui/DataTable';

interface Payee {
  id: string;
  name: string;
  addedAt: number;
  limit: Money;
}

const PAYEES: Payee[] = [
  { id: 'p1', name: 'Sneha Patil', addedAt: 3, limit: parseMoney('5000', 'INR') },
  { id: 'p2', name: 'Arjun Mehta', addedAt: 1, limit: parseMoney('25000', 'INR') },
  { id: 'p3', name: 'Fatima Shaikh', addedAt: 2, limit: parseMoney('1000', 'INR') },
];

const COLUMNS: Column<Payee>[] = [
  { key: 'name', header: 'Name', sortable: true },
  { key: 'addedAt', header: 'Added', sortable: true, cell: (n) => `#${String(n)}` },
  { key: 'limit', header: 'Limit', cell: (money) => money.currency },
  {
    key: 'display:actions',
    header: 'Actions',
    hideHeader: true,
    cell: (payee) => <button type="button">{`Pay ${payee.name}`}</button>,
  },
];

function SortableTable() {
  const [sort, setSort] = useState<SortState<Payee>>({ key: 'name', direction: 'asc' });
  return (
    <DataTable
      caption="Payees"
      rows={PAYEES}
      columns={COLUMNS}
      getRowId={(p) => p.id}
      sort={sort}
      onSortChange={setSort}
    />
  );
}

const names = () =>
  within(screen.getAllByRole('rowgroup')[1] ?? document.body)
    .getAllByRole('row')
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent);

describe('DataTable<Row>', () => {
  it('renders typed cells and sorts by sortable columns', async () => {
    const user = userEvent.setup();
    render(<SortableTable />);
    expect(names()).toEqual(['Arjun Mehta', 'Fatima Shaikh', 'Sneha Patil']);
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getByText('#3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pay Sneha Patil' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Added/ }));
    expect(names()).toEqual(['Arjun Mehta', 'Fatima Shaikh', 'Sneha Patil']); // addedAt 1, 2, 3
    await user.click(screen.getByRole('button', { name: /Added/ }));
    expect(names()).toEqual(['Sneha Patil', 'Fatima Shaikh', 'Arjun Mehta']);
  });

  it('rejects columns that do not fit the row type', () => {
    expectTypeOf<SortableKey<Payee>>().toEqualTypeOf<'id' | 'name' | 'addedAt'>();
    const bad: Column<Payee>[] = [
      // @ts-expect-error – "email" is not a field of Payee
      { key: 'email', header: 'E-mail' },
      // @ts-expect-error – `value` is a number here: numbers have no toUpperCase
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call -- the type error IS the test
      { key: 'addedAt', header: 'Added', cell: (value) => value.toUpperCase() },
      // @ts-expect-error – Money is not sortable without a comparator
      { key: 'limit', header: 'Limit', sortable: true },
      // @ts-expect-error – display columns need the "display:" prefix
      { key: 'actions', header: 'Actions', cell: () => null },
    ];
    expect(bad).toHaveLength(4);
  });
});
