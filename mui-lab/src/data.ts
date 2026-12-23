/** Static sample data: this project compares UI libraries, not data fetching. */
export interface Account {
  id: string;
  name: string;
  kind: string;
  masked: string;
  /** Minor units (paise/cents), as in NeoBank's Money. */
  balanceMinor: bigint;
  currency: 'INR' | 'USD';
}

export interface Tx {
  id: string;
  date: string;
  description: string;
  amountMinor: bigint;
}

export const ACCOUNTS: Account[] = [
  {
    id: 'acc-1001',
    name: 'Everyday Savings',
    kind: 'Savings',
    masked: '•••• 4821',
    balanceMinor: 18425075n,
    currency: 'INR',
  },
  {
    id: 'acc-1002',
    name: 'Business Current',
    kind: 'Current account',
    masked: '•••• 1907',
    balanceMinor: -1250000n,
    currency: 'INR',
  },
  {
    id: 'acc-2001',
    name: 'USD Travel Wallet',
    kind: 'Savings',
    masked: '•••• 0098',
    balanceMinor: 152010n,
    currency: 'USD',
  },
];

export const TRANSACTIONS: Tx[] = [
  { id: 't1', date: '2026-12-21', description: 'Salary – Acme Logistics', amountMinor: 9500000n },
  {
    id: 't2',
    date: '2026-12-18',
    description: 'Rent – Green Park Apartments',
    amountMinor: -2800000n,
  },
  { id: 't3', date: '2026-12-15', description: 'BigBasket order', amountMinor: -234650n },
  { id: 't4', date: '2026-12-12', description: 'Electricity – MSEDCL', amountMinor: -184000n },
];

export function formatMinor(minor: bigint, currency: 'INR' | 'USD', sign = false): string {
  const negative = minor < 0n;
  const abs = negative ? -minor : minor;
  const decimal = `${negative ? '-' : ''}${(abs / 100n).toString()}.${(abs % 100n).toString().padStart(2, '0')}`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    ...(sign && { signDisplay: 'always' }),
  }).format(decimal as `${number}`);
}
