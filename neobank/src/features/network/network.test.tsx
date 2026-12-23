import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addSample,
  HISTORY,
  isDegraded,
  type NetworkState,
} from '@/features/network/networkSocket';
import { sampleAt, setNetworkSampleInterval } from '@/mocks/networkStatus';
import { renderApp } from '@/test/renderApp';

describe('network samples', () => {
  it('flags degraded rails and keeps a bounded history', () => {
    const incident = sampleAt(30).rails.find((r) => r.rail === 'IMPS');
    expect(incident && isDegraded(incident)).toBe(true);
    const normal = sampleAt(5).rails.find((r) => r.rail === 'IMPS');
    expect(normal && isDegraded(normal)).toBe(false);
    let state: NetworkState = { samples: [] };
    for (let i = 0; i < 50; i += 1) state = addSample(state, sampleAt(i));
    expect(state.samples).toHaveLength(HISTORY);
  });
});

describe('payment network status page (WebSocket)', () => {
  beforeEach(() => {
    setNetworkSampleInterval(20);
  });
  afterEach(() => {
    setNetworkSampleInterval(1000);
  });

  it('shows live rail tiles and can pause updates', async () => {
    const { user } = renderApp('/status');
    const upi = (await screen.findByRole('heading', { name: 'UPI' })).closest('li');
    expect(within(upi ?? document.body).getByText('Operational')).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByRole('status', { name: 'Live updates: Live' }),
    ).toBeInTheDocument();

    const pause = screen.getByRole('button', { name: 'Pause updates' });
    await user.click(pause);
    expect(screen.getByRole('button', { name: 'Resume updates' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const frozen = within(upi ?? document.body).getByText('Payments per minute').nextSibling
      ?.textContent;
    await new Promise((resolve) => setTimeout(resolve, 200)); // about 10 samples arrive
    expect(
      within(upi ?? document.body).getByText('Payments per minute').nextSibling?.textContent,
    ).toBe(frozen);

    await user.click(screen.getByRole('button', { name: 'Resume updates' }));
    await waitFor(() => {
      expect(
        within(upi ?? document.body).getByText('Payments per minute').nextSibling?.textContent,
      ).not.toBe(frozen);
    });
  });
});
