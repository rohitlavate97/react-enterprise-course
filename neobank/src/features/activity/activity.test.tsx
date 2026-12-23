import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { listAuditEvents } from '@/api/files';
import { audit } from '@/mocks/data';
import { renderApp } from '@/test/renderApp';

describe('activity log', () => {
  it('loads older events with a cursor until there are no more', async () => {
    const { user } = renderApp('/activity');
    expect(await screen.findByText('Showing 20 events')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '21 Dec 2026' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show older activity' }));
    expect(await screen.findByText('Showing 40 events')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Show older activity' }));
    expect(await screen.findByText('Showing 45 events · That is everything.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Show older activity' })).not.toBeInTheDocument();
  });

  it('filters by action', async () => {
    const { user } = renderApp('/activity');
    await screen.findByText('Showing 20 events');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Show' }), 'SIGNED_IN');
    expect(await screen.findByText('Showing 12 events · That is everything.')).toBeInTheDocument();
    const first = within(screen.getByRole('main')).getAllByRole('listitem')[0];
    expect(within(first ?? document.body).getByText('Signed in')).toBeInTheDocument();
  });

  it('does not repeat events when new ones arrive between pages (unlike offsets)', async () => {
    const first = await listAuditEvents({});
    audit('SIGNED_IN', 'Signed in'); // a new event at the top
    const second = await listAuditEvents({ cursor: first.nextCursor });
    const ids = [...first.items, ...second.items].map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(second.items[0]?.id).toBe('ae-980');
  });
});
