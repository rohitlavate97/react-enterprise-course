import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { filterAuditEvents, highlightParts } from '@/features/audit/auditSearch';
import { renderApp } from '@/test/renderApp';

const resultsStatus = () => screen.getByText(/matching event/);
function bodyRows() {
  const [, body] = within(screen.getByRole('table', { name: 'Audit log' })).getAllByRole(
    'rowgroup',
  );
  if (!body) throw new Error('table body not found');
  return within(body).getAllByRole('row');
}
function firstRow() {
  const [row] = bodyRows();
  if (!row) throw new Error('no rows');
  return row;
}

describe('audit log search', () => {
  it('caps the rendered rows and says so', async () => {
    await renderApp('/audit', { as: 'admin' });
    expect(
      await screen.findByText(/Showing the newest 200 of 1,203 matching events\./),
    ).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(200);
  });

  it('filters as you type and highlights the matches', async () => {
    const { user } = await renderApp('/audit', { as: 'admin' });
    const search = await screen.findByRole('searchbox', { name: 'Search the audit log' });

    await user.type(search, 'rotated');

    expect(search).toHaveValue('rotated'); // the input never waits for the results
    await waitFor(() => {
      expect(resultsStatus()).toHaveTextContent('171 matching events.');
    });
    const marks = within(firstRow()).getAllByText('Rotated', {
      selector: 'mark',
    });
    expect(marks).toHaveLength(1);
  });

  it('switches between people and system events', async () => {
    const { user } = await renderApp('/audit', { as: 'admin' });
    await user.click(await screen.findByRole('button', { name: 'System' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'System' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });
    await waitFor(() => {
      expect(resultsStatus()).toHaveTextContent('Showing the newest 200 of 301 matching events.');
    });
    expect(within(firstRow()).getAllByRole('cell')[1]).toHaveTextContent('System');
  });
});

describe('auditSearch helpers', () => {
  const events = [
    { id: '1', at: '2026-12-21T09:00:00Z', actor: 'Priya Nair', action: 'Signed in' },
    { id: '2', at: '2026-12-21T08:00:00Z', actor: 'System', action: 'Nightly backup completed' },
  ];

  it('matches actor or action, case-insensitively, within a kind', () => {
    expect(filterAuditEvents(events, 'PRIYA', 'all').map((e) => e.id)).toEqual(['1']);
    expect(filterAuditEvents(events, 'backup', 'people')).toEqual([]);
    expect(filterAuditEvents(events, '  ', 'system').map((e) => e.id)).toEqual(['2']);
  });

  it('splits text around every match, keeping the original case', () => {
    expect(highlightParts('Signed in, signed out', 'SIGNED')).toEqual([
      { text: 'Signed', match: true },
      { text: ' in, ', match: false },
      { text: 'signed', match: true },
      { text: ' out', match: false },
    ]);
    expect(highlightParts('Signed in', '')).toEqual([{ text: 'Signed in', match: false }]);
  });
});
