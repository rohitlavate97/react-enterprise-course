import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { SelectField, TextField } from '@/shared/ui/Field';

const meta = {
  title: 'Design system/Field',
  component: TextField,
  args: { label: 'Amount (INR)', hint: 'Up to two decimal places, for example 1500.50' },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithError: Story = {
  args: { error: 'Enter an amount like 1500 or 1500.50', defaultValue: '12.345' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Amount (INR)' });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(/Enter an amount like 1500/);
  },
};

export const Select: Story = {
  render: () => (
    <SelectField label="To payee" error="Choose who to pay">
      <option value="">Choose a payee</option>
      <option>Sneha Patil · HDFC Bank •••• 3318</option>
    </SelectField>
  ),
};
