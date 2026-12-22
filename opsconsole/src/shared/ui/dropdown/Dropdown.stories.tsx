import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Dropdown } from '@/shared/ui/dropdown';

const meta = {
  title: 'Overlays/Dropdown',
  component: Dropdown,
  args: { children: null },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Dropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

const onSelect = fn();

export const Actions: Story = {
  render: () => (
    <div className="h-48">
      <Dropdown>
        <Dropdown.Trigger>Actions</Dropdown.Trigger>
        <Dropdown.Menu>
          <Dropdown.Item onSelect={onSelect}>Edit</Dropdown.Item>
          <Dropdown.Item onSelect={onSelect} disabled>
            Duplicate
          </Dropdown.Item>
          <Dropdown.Separator />
          <Dropdown.Item onSelect={onSelect} tone="danger">
            Archive
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Actions' }));
    await expect(canvas.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('menuitem', { name: 'Archive' })).toHaveFocus();
  },
};

export const RadioItems: Story = {
  render: () => (
    <div className="h-40">
      <Dropdown>
        <Dropdown.Trigger>Density</Dropdown.Trigger>
        <Dropdown.Menu>
          <Dropdown.Item checked onSelect={onSelect}>
            Comfortable
          </Dropdown.Item>
          <Dropdown.Item checked={false} onSelect={onSelect}>
            Compact
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Density' }));
    await expect(canvas.getByRole('menuitemradio', { name: 'Comfortable' })).toBeChecked();
  },
};
