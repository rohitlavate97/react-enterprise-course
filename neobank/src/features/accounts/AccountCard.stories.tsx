import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Account, AccountId } from '@/domain/account';
import { parseMoney } from '@/domain/money';
import { AccountCard } from '@/features/accounts/AccountCard';

const card: Account = {
  id: 'acc-1003' as AccountId,
  kind: 'creditCard',
  name: 'Platinum Card',
  maskedNumber: '•••• 7712',
  currency: 'INR',
  balance: parseMoney('-23419.40', 'INR'),
  creditLimit: parseMoney('200000', 'INR'),
  paymentDueDate: '2027-01-05',
};

const meta = {
  title: 'NeoBank/AccountCard',
  component: AccountCard,
  args: { account: card },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AccountCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CreditCard: Story = {};
export const Savings: Story = {
  args: {
    account: {
      id: 'acc-1001' as AccountId,
      kind: 'savings',
      name: 'Everyday Savings',
      maskedNumber: '•••• 4821',
      currency: 'INR',
      balance: parseMoney('184250.75', 'INR'),
      interestRatePercent: '3.50',
    },
  },
};
export const UsdWallet: Story = {
  args: {
    account: {
      id: 'acc-2001' as AccountId,
      kind: 'savings',
      name: 'USD Travel Wallet',
      maskedNumber: '•••• 0098',
      currency: 'USD',
      balance: parseMoney('1520.10', 'USD'),
      interestRatePercent: '1.25',
    },
  },
};
