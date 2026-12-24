import { delay, http, HttpResponse, sse } from 'msw';
import type { components } from '@/api/schema';
import { audit, db, MOCK_TODAY } from '@/mocks/data';
import { later, publish, subscribe } from '@/mocks/live';
import { fromMinor, toMinor } from '@/mocks/money';
import { businessLedger } from '@/mocks/ledger';
import { networkStatusHandler } from '@/mocks/networkStatus';
import { makePdf } from '@/mocks/pdf';
import { sniffType } from '@/shared/files/sniff';

type Schemas = components['schemas'];

const API = '/api/v1';
let latencyMs = 0;
export function setMockLatency(ms: number): void {
  latencyMs = ms;
}

/** How long a transfer stays PENDING before the mock bank settles it. */
let settleMs = 4000;
export function setTransferSettleMs(ms: number): void {
  settleMs = ms;
}

const MAX_UPLOAD_BYTES = 5_000_000; // 5 MB, decimal, as the contract says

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

  http.post(`${API}/rum`, async ({ request }) => {
    const samples = (await request.json()) as components['schemas']['VitalsSample'][];
    db.vitals.push(...samples.slice(0, 50));
    return new HttpResponse(null, { status: 202 });
  }),

  http.get(`${API}/accounts/:accountId/ledger`, async ({ params }) => {
    if (latencyMs) await delay(latencyMs);
    const id = params['accountId'];
    if (!db.accounts.some((account) => account.id === id)) {
      return problem(404, 'Not found', `No account ${String(id)}.`);
    }
    return HttpResponse.json(
      id === 'acc-1002' ? businessLedger() : db.transactions.filter((tx) => tx.accountId === id),
    );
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
    audit(
      'TRANSFER_CREATED',
      `Transfer of ${account.currency} ${body.amount.amount} to ${payee.name}`,
    );
    // Other tabs and devices learn about the new balance and transaction live.
    publish({ type: 'balance.updated', accountId: account.id, balance: account.balance });
    const transactionId = `tx-${transfer.id.slice(0, 8)}`;
    later(settleMs, () => {
      const tx = db.transactions.find((candidate) => candidate.id === transactionId);
      if (tx) tx.status = 'POSTED';
      transfer.status = 'COMPLETED';
      publish({
        type: 'transfer.updated',
        transferId: transfer.id,
        transactionId,
        accountId: account.id,
        status: 'COMPLETED',
      });
    });
    return HttpResponse.json(transfer, { status: 202 });
  }),

  // Server-Sent Events: MSW streams text/event-stream through fetch, so the
  // browser's EventSource (and the `eventsource` package in tests) receive it.
  sse<Record<components['schemas']['LiveEvent']['type'], components['schemas']['LiveEvent']>>(
    `${API}/stream/events`,
    ({ client, request }) => {
      client.send({ retry: 2000 }); // reconnect delay hint for EventSource
      const unsubscribe = subscribe(
        {
          send: ({ id, event, data }) => {
            client.send({ id, event, data });
          },
        },
        // Browsers send the header on their own reconnects; after a manual
        // reconnect (new EventSource) the client passes it as a query parameter.
        request.headers.get('Last-Event-ID') ??
          new URL(request.url).searchParams.get('lastEventId'),
      );
      request.signal.addEventListener('abort', unsubscribe);
    },
  ),

  http.get(`${API}/accounts/:accountId/statements`, async ({ params, request }) => {
    if (latencyMs) await delay(latencyMs);
    const account = db.accounts.find((candidate) => candidate.id === params['accountId']);
    const month = new URL(request.url).searchParams.get('month') ?? '';
    if (!account || !/^\d{4}-\d{2}$/.test(month)) {
      return problem(404, 'Not found', 'No statement for this account and month.');
    }
    const rows = db.transactions
      .filter((tx) => tx.accountId === account.id && tx.status !== 'FAILED')
      .filter((tx) => {
        const local = new Date(new Date(tx.bookedAt).getTime() + 330 * 60_000);
        return local.toISOString().startsWith(month);
      });
    const pdf = makePdf([
      'NeoBank (demo) - Account statement',
      `${account.name} ${account.maskedNumber} - ${month}`,
      `Closing balance: ${account.currency} ${account.balance.amount}`,
      '',
      ...rows.map(
        (tx) =>
          `${tx.bookedAt.slice(0, 10)}  ${tx.description}  ${tx.direction === 'DEBIT' ? '-' : '+'}${tx.amount.amount}`,
      ),
    ]);
    audit('STATEMENT_DOWNLOADED', `Downloaded the ${month} statement for ${account.name}`);
    const name = `NeoBank-statement-${account.id}-${month}.pdf`;
    return new HttpResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${name}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      },
    });
  }),

  http.post(`${API}/kyc/documents`, async ({ request }) => {
    // Slower in development (1.5 s) so the uploading state and Cancel can be seen;
    // instant in tests (latency 0).
    if (latencyMs) await delay(latencyMs * 5);
    const form = await request.formData();
    const file = form.get('file');
    const documentType = form.get('documentType');
    // A form field is a string or a File. Not `file instanceof File`: in
    // jsdom tests, the parsed body's File is Node's class and `File` is jsdom's,
    // so instanceof is false across the two "realms" (a Phase 15 finding).
    if (
      file === null ||
      typeof file === 'string' ||
      (documentType !== 'PROOF_OF_ADDRESS' && documentType !== 'PROOF_OF_IDENTITY')
    ) {
      return problem(400, 'Bad request', 'A documentType and a file are required.');
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return problem(413, 'Payload too large', 'Files can be at most 5 MB.', 'FILE_TOO_LARGE');
    }
    // Never trust the name or the declared type: check the bytes.
    const type = sniffType(new Uint8Array(await file.slice(0, 8).arrayBuffer()));
    if (!type) {
      return problem(
        415,
        'Unsupported media type',
        'Upload a PDF, JPEG or PNG.',
        'UNSUPPORTED_TYPE',
      );
    }
    const document: components['schemas']['KycDocument'] = {
      id: `kyc-${crypto.randomUUID().slice(0, 8)}`,
      documentType,
      fileName: file.name,
      sizeBytes: file.size,
      status: 'IN_REVIEW',
      uploadedAt: new Date().toISOString(),
    };
    db.kycDocuments.unshift(document);
    audit('DOCUMENT_UPLOADED', `Uploaded ${file.name} for review`);
    return HttpResponse.json(document, { status: 201 });
  }),

  http.get(`${API}/audit-events`, async ({ request }) => {
    if (latencyMs) await delay(latencyMs);
    const url = new URL(request.url);
    const limit = Math.min(Number(url.searchParams.get('limit') ?? '20'), 50);
    const action = url.searchParams.get('action');
    const cursor = url.searchParams.get('cursor');
    const all = db.audit.filter((event) => action === null || event.action === action);
    // The cursor is the id of the last event already shown: new events
    // arriving at the top do not shift the next page, unlike an offset.
    const start = cursor === null ? 0 : all.findIndex((event) => event.id === cursor) + 1;
    const items = all.slice(start, start + limit);
    const last = items.at(-1);
    return HttpResponse.json({
      items,
      ...(last && start + limit < all.length && { nextCursor: last.id }),
    } satisfies components['schemas']['AuditPage']);
  }),

  networkStatusHandler,
];
