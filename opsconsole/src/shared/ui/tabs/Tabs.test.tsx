import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tabs } from '@/shared/ui/tabs';

function Example(props: { value?: string; onValueChange?: (value: string) => void }) {
  return (
    <Tabs defaultValue="users" {...props}>
      <Tabs.List label="Sections">
        <Tabs.Tab value="users">Users</Tabs.Tab>
        <Tabs.Tab value="roles">Roles</Tabs.Tab>
        <Tabs.Tab value="billing" disabled>
          Billing
        </Tabs.Tab>
        <Tabs.Tab value="audit">Audit</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="users">Users content</Tabs.Panel>
      <Tabs.Panel value="roles">Roles content</Tabs.Panel>
      <Tabs.Panel value="billing">Billing content</Tabs.Panel>
      <Tabs.Panel value="audit">Audit content</Tabs.Panel>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('connects tabs and panels for assistive technology', () => {
    render(<Example />);
    const tab = screen.getByRole('tab', { name: 'Users' });
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeInTheDocument();
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel', { name: 'Users' })).toHaveTextContent('Users content');
    // Only the selected panel is visible (others are hidden, not removed).
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1);
  });

  it('selects with a click', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole('tab', { name: 'Roles' }));
    expect(screen.getByRole('tabpanel', { name: 'Roles' })).toHaveTextContent('Roles content');
  });

  it('follows the WAI-ARIA keyboard pattern, skipping disabled tabs', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole('tab', { name: 'Users' })).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Roles' })).toHaveFocus();
    await user.keyboard('{ArrowRight}'); // Billing is disabled
    expect(screen.getByRole('tab', { name: 'Audit' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Audit' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}'); // wraps
    expect(screen.getByRole('tab', { name: 'Users' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Audit' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { name: 'Users' })).toHaveFocus();

    // Tab leaves the list and lands on the panel.
    await user.tab();
    expect(screen.getByRole('tabpanel', { name: 'Users' })).toHaveFocus();
  });

  it('can be controlled by the parent', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Example value="roles" onValueChange={onValueChange} />);
    await user.click(screen.getByRole('tab', { name: 'Audit' }));
    expect(onValueChange).toHaveBeenCalledWith('audit');
    // The parent did not change `value`, so Roles stays selected.
    expect(screen.getByRole('tab', { name: 'Roles' })).toHaveAttribute('aria-selected', 'true');
  });
});
