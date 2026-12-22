import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

describe('settings (lazy route with an unsaved-changes blocker)', () => {
  it('loads the lazily imported page', async () => {
    await renderApp('/settings', { as: 'admin' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
  });

  it('asks before leaving with unsaved changes', async () => {
    const { user, location } = await renderApp('/settings', { as: 'admin' });
    await user.type(await screen.findByRole('textbox', { name: 'Organisation name' }), ' Ltd');
    const nav = screen.getByRole('navigation', { name: 'Main' });

    await user.click(within(nav).getByRole('link', { name: 'Users' }));
    const dialog = await screen.findByRole('dialog', { name: 'Leave without saving?' });
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(location()).toBe('/settings');
    expect(screen.getByRole('textbox', { name: 'Organisation name' })).toHaveValue(
      'Acme Logistics Ltd',
    );

    await user.click(within(nav).getByRole('link', { name: 'Users' }));
    await user.click(await screen.findByRole('button', { name: 'Leave page' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument();
  });

  it('lets saved changes leave freely', async () => {
    const { user } = await renderApp('/settings', { as: 'admin' });
    await user.type(await screen.findByRole('textbox', { name: 'Organisation name' }), ' Ltd');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await user.click(
      within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Roles' }),
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Roles' })).toBeInTheDocument();
  });

  it('is refused to operators', async () => {
    await renderApp('/settings', { as: 'operator' });
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
  });
});
