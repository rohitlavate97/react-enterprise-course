import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { recentMonths } from '@/features/accounts/recentMonths';
import { db } from '@/mocks/data';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

describe('statement download', () => {
  it('lists the last complete months in the bank’s time zone', () => {
    // 31 Dec 20:00 UTC is already 1 Jan in India: December is complete.
    expect(recentMonths(new Date('2026-12-31T20:00:00Z'), 3)).toEqual([
      '2026-12',
      '2026-11',
      '2026-10',
    ]);
    expect(recentMonths(new Date('2026-12-31T17:00:00Z'), 1)).toEqual(['2026-11']);
  });

  it('saves the server’s PDF under the server’s file name, and logs it', async () => {
    const createObjectURL = vi.fn<(blob: Blob) => string>(() => 'blob:statement');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const clicks: string[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicks.push(this.download);
    });

    const { user } = renderApp('/accounts/acc-1001');
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Month' }), '2026-11');
    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => {
      expect(clicks).toEqual(['NeoBank-statement-acc-1001-2026-11.pdf']);
    });
    const blob = createObjectURL.mock.calls[0]?.[0];
    if (!blob) throw new Error('no blob');
    expect(blob.type).toBe('application/pdf');
    expect(new TextDecoder().decode(await blob.slice(0, 8).arrayBuffer())).toBe('%PDF-1.4');
    await waitFor(() => {
      expect(revokeObjectURL).toHaveBeenCalledWith('blob:statement');
    });
    expect(db.audit[0]).toMatchObject({ action: 'STATEMENT_DOWNLOADED' });
  });

  it('shows the server’s error', async () => {
    server.use(
      http.get('/api/v1/accounts/:id/statements', () =>
        HttpResponse.json(
          { title: 'Not found', status: 404, detail: 'No statement yet.' },
          { status: 404 },
        ),
      ),
    );
    const { user } = renderApp('/accounts/acc-1001');
    await user.click(await screen.findByRole('button', { name: 'Download PDF' }));
    expect(
      await screen.findByText('The statement could not be downloaded (No statement yet.).'),
    ).toBeInTheDocument();
  });
});
