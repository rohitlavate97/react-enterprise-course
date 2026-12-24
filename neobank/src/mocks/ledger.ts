import type { components } from '@/api/schema';
import { fromMinor } from '@/mocks/money';

type TransactionDto = components['schemas']['Transaction'];

const COUNTERPARTIES = [
  ['Tata Steel Ltd', 'CREDIT', 'TRANSFER'],
  ['Mahindra Logistics', 'CREDIT', 'TRANSFER'],
  ['Office rent – Baner', 'DEBIT', 'RENT'],
  ['MSEDCL electricity', 'DEBIT', 'UTILITIES'],
  ['Airtel Business', 'DEBIT', 'UTILITIES'],
  ['Salary run', 'DEBIT', 'SALARY'],
  ['GST payment', 'DEBIT', 'OTHER'],
  ['Amazon Business', 'DEBIT', 'CARD_PAYMENT'],
  ['Swiggy corporate', 'DEBIT', 'GROCERIES'],
  ['Infosys BPM', 'CREDIT', 'TRANSFER'],
  ['Courier – Blue Dart', 'DEBIT', 'OTHER'],
  ['Refund – vendor', 'CREDIT', 'OTHER'],
] as const;

let cached: TransactionDto[] | undefined;

/**
 * 10,000 deterministic transactions for Business Current in 2026, newest
 * first, built once on first use (about 20 ms) so tests that never touch the
 * explorer do not pay for it.
 */
export function businessLedger(): TransactionDto[] {
  if (cached) return cached;
  const end = Date.UTC(2026, 11, 21, 12, 0);
  const start = Date.UTC(2026, 0, 1, 3, 0);
  const step = (end - start) / 10_000;
  cached = Array.from({ length: 10_000 }, (_, i) => {
    const pick = COUNTERPARTIES[(i * 7 + (i >> 3)) % COUNTERPARTIES.length] ?? COUNTERPARTIES[0];
    const [name, direction, category] = pick;
    // Deterministic amounts between ₹120 and ₹2,50,000.
    const minor = 12_000n + BigInt((i * 104_729) % 24_988_000);
    return {
      id: `led-${String(10_000 - i).padStart(5, '0')}`,
      accountId: 'acc-1002',
      bookedAt: new Date(end - i * step).toISOString(),
      description: `${name} #${String(10_000 - i)}`,
      direction,
      amount: { amount: fromMinor(minor), currency: 'INR' },
      status: i % 97 === 5 ? 'FAILED' : i < 3 ? 'PENDING' : 'POSTED',
      category,
      ...(i % 97 === 5 && { failureReason: 'Beneficiary account closed' }),
    } satisfies TransactionDto;
  });
  return cached;
}
