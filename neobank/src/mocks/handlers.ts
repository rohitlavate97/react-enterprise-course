import { delay, http, HttpResponse } from 'msw';
import { db } from '@/mocks/data';

const API = '/api/v1';
let latencyMs = 0;
export function setMockLatency(ms: number): void {
  latencyMs = ms;
}

function problem(status: number, title: string, detail: string) {
  return HttpResponse.json(
    { title, status, detail, traceId: crypto.randomUUID().slice(0, 16) },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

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
    const q = (url.searchParams.get('q') ?? '').toLowerCase();
    const rows = db.transactions
      .filter((tx) => tx.accountId === params['accountId'])
      .filter((tx) => direction === null || tx.direction === direction)
      .filter((tx) => q === '' || tx.description.toLowerCase().includes(q))
      .sort((a, b) => b.bookedAt.localeCompare(a.bookedAt));
    return HttpResponse.json({
      content: rows.slice(page * size, page * size + size),
      page: {
        size,
        number: page,
        totalElements: rows.length,
        totalPages: Math.ceil(rows.length / size),
      },
    });
  }),
];
