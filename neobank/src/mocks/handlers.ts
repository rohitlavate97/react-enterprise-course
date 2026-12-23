import { delay, http, HttpResponse } from 'msw';
import type { components } from '@/api/schema';
import { db, MOCK_TODAY } from '@/mocks/data';
import { fromMinor, toMinor } from '@/mocks/money';

type Schemas = components['schemas'];

const API = '/api/v1';
let latencyMs = 0;
export function setMockLatency(ms: number): void {
  latencyMs = ms;
}

function problem(status: number, title: string, detail: string, code?: string) {
  return HttpResponse.json(
    {
      title,
      status,
      detail,
      traceId: crypto.randomUUID().slice(0, 16),
      ...(code && { code }),
    },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

const SORTS = {
  'bookedAt,asc': (a, b) => a.bookedAt.localeCompare(b.bookedAt),
  'bookedAt,desc': (a, b) => b.bookedAt.localeCompare(a.bookedAt),
  'amount,asc': (a, b) => compareMinor(signedMinor(a), signedMinor(b)),
  'amount,desc': (a, b) => compareMinor(signedMinor(b), signedMinor(a)),
} satisfies Record<string, (a: Schemas['Transaction'], b: Schemas['Transaction']) => number>;

function signedMinor(tx: Schemas['Transaction']): bigint {
  const minor = toMinor(tx.amount.amount);
  return tx.direction === 'DEBIT' ? -minor : minor;
}
function compareMinor(a: bigint, b: bigint): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
function isSort(value: string): value is keyof typeof SORTS {
  return Object.hasOwn(SORTS, value);
}

/** What the account can still spend: the mock's copy of domain/account.ts's rule. */
function availableMinor(account: Schemas['Account']): bigint {
  const balance = toMinor(account.balance.amount);
  switch (account.type) {
    case 'SAVINGS':
      return balance;
    case 'CURRENT':
      return balance + toMinor(account.overdraftLimit.amount);
    case 'CREDIT_CARD':
      return balance + toMinor(account.creditLimit.amount);
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const handlers = [
  http.get(`${API}/accounts`, async () => {
    if (latencyMs) await delay(latencyMs);
    return HttpResponse.json(db.accounts);
  }),

  http.get(`${API}/accounts/:accountId/transactions`, async ({ params, request }) => {
    if (latencyMs) await delay(latencyMs);
    if (!db.accounts.some((account) => account.id === params['accountId'])) {
      return problem(404, 'Not found', `No account ${String(params['accountId'])}.`);
    }
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '0');
    const size = Number(url.searchParams.get('size') ?? '20');
    const direction = url.searchParams.get('direction');
    const status = url.searchParams.get('status');
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const sort = url.searchParams.get('sort') ?? 'bookedAt,desc';
    if (!isSort(sort)) return problem(400, 'Bad request', `Unsupported sort "${sort}".`);
    const rows = db.transactions
      .filter((tx) => tx.accountId === params['accountId'])
      .filter((tx) => direction === null || tx.direction === direction)
      .filter((tx) => status === null || tx.status === status)
      .filter((tx) => q === '' || tx.description.toLowerCase().includes(q))
      .sort(SORTS[sort]);
    return HttpResponse.json({
      content: rows.slice(page * size, page * size + size),
      page: {
        size,
        number: page,
        totalElements: rows.length,
        totalPages: Math.ceil(rows.length / size),
      },
    } satisfies Schemas['PagedTransactions']);
  }),

  http.get(`${API}/accounts/:accountId/insights`, async ({ params, request }) => {
    if (latencyMs) await delay(latencyMs);
    const account = db.accounts.find((candidate) => candidate.id === params['accountId']);
    if (!account) return problem(404, 'Not found', `No account ${String(params['accountId'])}.`);
    const months = Number(new URL(request.url).searchParams.get('months') ?? '6');
    const [year = 2026, month = 12] = MOCK_TODAY.split('-').map(Number);
    const keys = Array.from({ length: months }, (_, i) => {
      const d = new Date(Date.UTC(year, month - 1 - (months - 1 - i), 1));
      return d.toISOString().slice(0, 7);
    });
    const flows = new Map(keys.map((key) => [key, { in: 0n, out: 0n }]));
    const byCategory = new Map<Schemas['Category'], bigint>();
    for (const tx of db.transactions) {
      // Failed payments never moved money; pending ones are shown as booked.
      if (tx.accountId !== account.id || tx.status === 'FAILED') continue;
      // Bucket by the bank's business day (India), not by UTC.
      const local = new Date(new Date(tx.bookedAt).getTime() + 330 * 60_000);
      const flow = flows.get(local.toISOString().slice(0, 7));
      if (!flow) continue;
      const minor = toMinor(tx.amount.amount);
      if (tx.direction === 'CREDIT') flow.in += minor;
      else {
        flow.out += minor;
        byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0n) + minor);
      }
    }
    const money = (minor: bigint) => ({ amount: fromMinor(minor), currency: account.currency });
    return HttpResponse.json({
      accountId: account.id,
      currency: account.currency,
      monthly: [...flows].map(([key, flow]) => ({
        month: key,
        moneyIn: money(flow.in),
        moneyOut: money(flow.out),
      })),
      byCategory: [...byCategory]
        .sort(([, a], [, b]) => compareMinor(b, a))
        .map(([category, total]) => ({ category, total: money(total) })),
    } satisfies Schemas['AccountInsights']);
  }),

  http.get(`${API}/beneficiaries`, async () => {
    if (latencyMs) await delay(latencyMs);
    return HttpResponse.json(db.beneficiaries);
  }),

  http.post(`${API}/transfers`, async ({ request }) => {
    if (latencyMs) await delay(latencyMs);
    const key = request.headers.get('Idempotency-Key') ?? '';
    if (!UUID.test(key)) {
      return problem(400, 'Bad request', 'Idempotency-Key header must be a UUID.');
    }
    const raw = await request.text();
    const previous = db.transfers.get(key);
    if (previous) {
      // A retry of the same request returns the first result, and moves no money.
      return previous.body === raw
        ? HttpResponse.json(previous.transfer, { status: 202 })
        : problem(
            409,
            'Conflict',
            'This Idempotency-Key was used for a different transfer.',
            'IDEMPOTENCY_CONFLICT',
          );
    }
    const body = JSON.parse(raw) as Schemas['TransferRequest'];
    const account = db.accounts.find((candidate) => candidate.id === body.fromAccountId);
    const payee = db.beneficiaries.find((candidate) => candidate.id === body.beneficiaryId);
    if (!account || !payee) {
      return problem(422, 'Unprocessable', 'Unknown account or payee.', 'UNKNOWN_PARTY');
    }
    if (account.currency !== body.amount.currency || payee.currency !== body.amount.currency) {
      return problem(
        422,
        'Unprocessable',
        `${payee.name} receives ${payee.currency}; this account pays in ${account.currency}.`,
        'CURRENCY_MISMATCH',
      );
    }
    const amount = toMinor(body.amount.amount);
    if (amount <= 0n) {
      return problem(422, 'Unprocessable', 'Amount must be positive.', 'INVALID_AMOUNT');
    }
    if (amount > availableMinor(account)) {
      return problem(
        422,
        'Unprocessable',
        'The amount is more than this account can spend.',
        'INSUFFICIENT_FUNDS',
      );
    }
    account.balance = {
      amount: fromMinor(toMinor(account.balance.amount) - amount),
      currency: account.currency,
    };
    const transfer: Schemas['Transfer'] = {
      id: crypto.randomUUID(),
      status: 'PENDING',
      fromAccountId: account.id,
      beneficiaryId: payee.id,
      amount: body.amount,
      ...(body.reference && { reference: body.reference }),
      createdAt: new Date().toISOString(),
    };
    db.transactions.unshift({
      id: `tx-${transfer.id.slice(0, 8)}`,
      accountId: account.id,
      bookedAt: transfer.createdAt,
      description: `Transfer to ${payee.name}${body.reference ? ` – ${body.reference}` : ''}`,
      direction: 'DEBIT',
      amount: body.amount,
      status: 'PENDING',
      category: 'TRANSFER',
    });
    db.transfers.set(key, { body: raw, transfer });
    return HttpResponse.json(transfer, { status: 202 });
  }),
];
