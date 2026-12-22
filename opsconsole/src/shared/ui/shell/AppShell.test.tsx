import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { HomeIcon, SettingsIcon } from '@/shared/components/icons';
import { AppShell } from '@/shared/ui/shell/AppShell';
import { SideNav } from '@/shared/ui/shell/SideNav';

function renderShell() {
  render(
    <AppShell
      brand="OpsConsole"
      navigation={
        <SideNav
          items={[
            { label: 'Overview', href: '/', icon: HomeIcon },
            { label: 'Settings', href: '/settings', icon: SettingsIcon },
          ]}
        />
      }
      headerActions={<button type="button">Account</button>}
    >
      <h1>Overview</h1>
    </AppShell>,
    { wrapper: ({ children }) => <MemoryRouter initialEntries={['/']}>{children}</MemoryRouter> },
  );
}

describe('AppShell', () => {
  it('renders its slots in landmark regions', () => {
    renderShell();
    expect(screen.getByRole('banner')).toHaveTextContent('OpsConsole');
    expect(screen.getByRole('button', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Overview');
  });

  it('marks the current page in the navigation', () => {
    renderShell();
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Settings' })).not.toHaveAttribute('aria-current');
  });

  it('starts with a skip link to the main content', async () => {
    const user = userEvent.setup();
    renderShell();
    await user.tab();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
  });

  it('toggles the navigation on small screens', async () => {
    const user = userEvent.setup();
    renderShell();
    const toggle = screen.getByRole('button', { name: 'Navigation' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'app-navigation');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });
});
