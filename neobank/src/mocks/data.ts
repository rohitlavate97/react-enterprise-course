import type { components } from '@/api/schema';

type AccountDto = components['schemas']['Account'];
type TransactionDto = components['schemas']['Transaction'];
type BeneficiaryDto = components['schemas']['Beneficiary'];
type TransferDto = components['schemas']['Transfer'];

/** Demo ledger. All money movement in NeoBank is simulated. */
export const ACCOUNTS: AccountDto[] = [
  {
    id: 'acc-1001',
    type: 'SAVINGS',
    name: 'Everyday Savings',
    maskedNumber: '•••• 4821',
    currency: 'INR',
    balance: { amount: '184250.75', currency: 'INR' },
    interestRatePercent: '3.50',
  },
  {
    id: 'acc-1002',
    type: 'CURRENT',
    name: 'Business Current',
    maskedNumber: '•••• 1907',
    currency: 'INR',
    balance: { amount: '-12500.00', currency: 'INR' },
    overdraftLimit: { amount: '50000.00', currency: 'INR' },
  },
  {
    id: 'acc-1003',
    type: 'CREDIT_CARD',
    name: 'Platinum Card',
    maskedNumber: '•••• 7712',
    currency: 'INR',
    balance: { amount: '-23419.40', currency: 'INR' },
    creditLimit: { amount: '200000.00', currency: 'INR' },
    paymentDueDate: '2027-01-05',
  },
  {
    id: 'acc-2001',
    type: 'SAVINGS',
    name: 'USD Travel Wallet',
    maskedNumber: '•••• 0098',
    currency: 'USD',
    balance: { amount: '1520.10', currency: 'USD' },
    interestRatePercent: '1.25',
  },
];

const TEMPLATES: Pick<TransactionDto, 'description' | 'category' | 'direction'>[] = [
  { description: 'Salary – Acme Logistics', category: 'SALARY', direction: 'CREDIT' },
  { description: 'Rent – Green Park Apartments', category: 'RENT', direction: 'DEBIT' },
  { description: 'BigBasket order', category: 'GROCERIES', direction: 'DEBIT' },
  { description: 'Electricity – MSEDCL', category: 'UTILITIES', direction: 'DEBIT' },
  { description: 'UPI to Sneha Patil', category: 'TRANSFER', direction: 'DEBIT' },
  { description: 'Card payment – Platinum Card', category: 'CARD_PAYMENT', direction: 'DEBIT' },
  { description: 'Refund – Flipkart', category: 'OTHER', direction: 'CREDIT' },
];
const AMOUNTS = ['95000.00', '28000.00', '2346.50', '1840.00', '1500.00', '12000.00', '799.00'];

/**
 * 60 deterministic transactions per INR account, one every 72 hours back from
 * 21 Dec 2026: about six months, enough for the Phase 14 insights chart.
 */
function buildTransactions(): TransactionDto[] {
  const newest = Date.UTC(2026, 11, 21, 9, 30);
  return ACCOUNTS.filter((account) => account.currency === 'INR').flatMap((account, a) =>
    Array.from({ length: 60 }, (_, i): TransactionDto => {
      const t = (i + a) % TEMPLATES.length;
      const template = TEMPLATES[t] ?? TEMPLATES[0];
      const status = i === 0 ? 'PENDING' : i === 4 ? 'FAILED' : 'POSTED';
      return {
        id: `tx-${account.id}-${String(i + 1).padStart(3, '0')}`,
        accountId: account.id,
        bookedAt: new Date(newest - i * 72 * 3_600_000).toISOString(),
        description: template?.description ?? 'Payment',
        category: template?.category ?? 'OTHER',
        direction: template?.direction ?? 'DEBIT',
        amount: { amount: AMOUNTS[t] ?? '100.00', currency: 'INR' },
        status,
        ...(status === 'FAILED' && { failureReason: 'Beneficiary bank unavailable' }),
      };
    }),
  );
}

export const BENEFICIARIES: BeneficiaryDto[] = [
  {
    id: 'ben-2201',
    name: 'Sneha Patil',
    bankName: 'HDFC Bank',
    maskedAccount: '•••• 3318',
    currency: 'INR',
  },
  {
    id: 'ben-2202',
    name: 'Green Park Apartments',
    bankName: 'ICICI Bank',
    maskedAccount: '•••• 0642',
    currency: 'INR',
  },
  {
    id: 'ben-2203',
    name: 'Ravi Kulkarni',
    bankName: 'State Bank of India',
    maskedAccount: '•••• 5170',
    currency: 'INR',
  },
  {
    id: 'ben-3301',
    name: 'Maya Chen',
    bankName: 'Chase (US)',
    maskedAccount: '•••• 9024',
    currency: 'USD',
  },
];

/** The "today" the demo data is anchored to. */
export const MOCK_TODAY = '2026-12-21';

function createDb() {
  return {
    accounts: structuredClone(ACCOUNTS),
    transactions: buildTransactions(),
    beneficiaries: structuredClone(BENEFICIARIES),
    /** Idempotency-Key → the request body it was first used with, and the result. */
    transfers: new Map<string, { body: string; transfer: TransferDto }>(),
  };
}

/** Mutable: POST /transfers changes balances. Tests reset it after each test. */
export let db = createDb();

export function resetDb(): void {
  db = createDb();
}
