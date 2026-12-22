import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router';
import { HomeIcon, ListIcon, SettingsIcon, ShieldIcon } from '@/shared/components/icons';
import { Button } from '@/shared/components/Button';
import { AppShell } from '@/shared/ui/shell/AppShell';
import { SideNav } from '@/shared/ui/shell/SideNav';

const meta = {
  title: 'Layout/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  // SideNav uses NavLink, which needs a router; a MemoryRouter is enough here.
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/']}>
        <Story />
      </MemoryRouter>
    ),
  ],
  args: {
    brand: 'OpsConsole',
    navigation: (
      <SideNav
        items={[
          { label: 'Overview', href: '/', icon: HomeIcon },
          { label: 'Roles', href: '/roles', icon: ShieldIcon },
          { label: 'Audit log', href: '/audit', icon: ListIcon },
          { label: 'Settings', href: '/settings', icon: SettingsIcon },
        ]}
      />
    ),
    headerActions: (
      <Button variant="ghost" size="sm">
        Priya Nair
      </Button>
    ),
    children: <h1 className="text-2xl font-semibold">Page content goes here</h1>,
  },
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
};
