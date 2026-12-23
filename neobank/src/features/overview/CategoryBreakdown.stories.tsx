import type { Meta, StoryObj } from '@storybook/react-vite';
import { parseMoney } from '@/domain/money';
import { CategoryBreakdown } from '@/features/overview/CategoryBreakdown';

const meta = {
  title: 'NeoBank/CategoryBreakdown',
  component: CategoryBreakdown,
  args: {
    items: [
      { category: 'rent', total: parseMoney('252000', 'INR') },
      { category: 'cardPayment', total: parseMoney('96000', 'INR') },
      { category: 'groceries', total: parseMoney('18772', 'INR') },
      { category: 'utilities', total: parseMoney('14720', 'INR') },
    ],
  },
  decorators: [
    (Story) => (
      <div className="max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CategoryBreakdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { items: [] } };
