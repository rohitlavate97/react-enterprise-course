import { screen, within } from '@testing-library/react';
import { delay, http as mockHttp } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { problem } from '@/mocks/handlers';
import { server } from '@/mocks/node';
import { renderApp } from '@/test/renderApp';

describe('overview widgets', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows the page at once with skeletons, then each widget as its data arrives', async () => {
    server.use(
      mockHttp.get('/api/v1/audit-events', async () => {
        await delay(300); // slower than the users request
      }),
    );
    await renderApp('/', { as: 'admin' });

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Operations overview' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('status', { name: '' })).toBeInTheDocument();
    // Users arrive first; activity is still loading.
    expect(await screen.findByText('Users', { selector: 'dt' })).toBeInTheDocument();
    expect(screen.getByText('Loading Recent activity…')).toBeInTheDocument();
    // Then activity, with no reload of the stats.
    expect(await screen.findByRole('heading', { name: 'Recent activity' })).toBeInTheDocument();
    expect(screen.queryByText(/^Loading /)).not.toBeInTheDocument();
  });

  it('contains a failing widget and lets the user retry it', async () => {
    let failing = true;
    server.use(
      mockHttp.get('/api/v1/audit-events', () =>
        failing ? problem(503, 'Service unavailable', 'The audit service is down.') : undefined,
      ),
    );
    const { user } = await renderApp('/', { as: 'admin' });

    const failed = await screen.findByRole('region', { name: 'Recent activity' });
    expect(within(failed).getByRole('alert')).toHaveTextContent(
      /Recent activity could not be loaded\.The audit service is down\. \(reference [\w-]+\)/,
    );
    // The rest of the page is unaffected.
    expect(await screen.findByText('Users', { selector: 'dt' })).toBeInTheDocument();

    failing = false;
    await user.click(within(failed).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Recent activity' })).toBeInTheDocument();
    expect(screen.queryByText(/could not be loaded/)).not.toBeInTheDocument();
  });
});
