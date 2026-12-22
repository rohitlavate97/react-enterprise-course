import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DataTable, type Column } from '@/shared/ui/DataTable';

interface Invoice {
  id: string;
  number: string;
  amount: number;
}

const columns: Column<Invoice>[] = [
  { id: 'number', header: 'Invoice', cell: (row) => row.number },
  { id: 'amount', header: 'Amount', align: 'end', cell: (row) => `₹${row.amount.toFixed(2)}` },
  {
    id: 'actions',
    header: 'Actions',
    hideHeader: true,
    cell: (row) => <button type="button">Open {row.number}</button>,
  },
];

describe('DataTable', () => {
  it('renders each cell with its column render prop', () => {
    render(
      <DataTable
        caption="Invoices"
        columns={columns}
        rows={[{ id: '1', number: 'INV-001', amount: 1250 }]}
        getRowId={(row) => row.id}
      />,
    );
    const table = screen.getByRole('table', { name: 'Invoices' });
    expect(within(table).getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument();
    expect(within(table).getByRole('cell', { name: '₹1250.00' })).toBeInTheDocument();
    expect(within(table).getByRole('button', { name: 'Open INV-001' })).toBeInTheDocument();
  });

  it('shows the empty state across all columns', () => {
    render(
      <DataTable
        caption="Invoices"
        columns={columns}
        rows={[]}
        getRowId={(row) => row.id}
        empty="No invoices yet."
      />,
    );
    const cell = screen.getByRole('cell', { name: 'No invoices yet.' });
    expect(cell).toHaveAttribute('colspan', '3');
  });
});
