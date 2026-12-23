import { describe, expect, it } from 'vitest';
import { db } from '@/mocks/data';

const API = `${window.location.origin}/api/v1`;

function post(key: string, body: object) {
  return fetch(`${API}/transfers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify(body),
  });
}

const BODY = {
  fromAccountId: 'acc-1001',
  beneficiaryId: 'ben-2201',
  amount: { amount: '1000.00', currency: 'INR' },
};

describe('mock bank: idempotent transfers', () => {
  it('replays the first result for a repeated key and moves the money once', async () => {
    const key = crypto.randomUUID();
    const first = await post(key, BODY);
    const second = await post(key, BODY);
    expect(first.status).toBe(202);
    expect(second.status).toBe(202);
    expect(((await second.json()) as { id: string }).id).toBe(
      ((await first.json()) as { id: string }).id,
    );
    expect(db.accounts[0]?.balance.amount).toBe('183250.75'); // 184250.75 − 1000, once
  });

  it('rejects a reused key with a different body (409) and a missing key (400)', async () => {
    const key = crypto.randomUUID();
    await post(key, BODY);
    const changed = await post(key, { ...BODY, amount: { amount: '9.99', currency: 'INR' } });
    expect(changed.status).toBe(409);
    expect(await changed.json()).toMatchObject({ code: 'IDEMPOTENCY_CONFLICT' });
    expect((await post('not-a-uuid', BODY)).status).toBe(400);
  });
});

describe('mock bank: insights', () => {
  it('buckets by Indian date and ignores failed payments', async () => {
    const response = await fetch(`${API}/accounts/acc-1001/insights?months=6`);
    const insights = (await response.json()) as {
      monthly: { month: string }[];
      byCategory: { category: string; total: { amount: string } }[];
    };
    expect(insights.monthly.map((m) => m.month)).toEqual([
      '2026-07',
      '2026-08',
      '2026-09',
      '2026-10',
      '2026-11',
      '2026-12',
    ]);
    // 8 transfers of ₹1,500 fall in the window; one FAILED, so 7 × 1500.
    const transfers = insights.byCategory.find((c) => c.category === 'TRANSFER');
    expect(transfers?.total.amount).toBe('10500.00');
  });
});

describe('mock bank: statement PDF', () => {
  it('writes only characters the standard PDF font can show', async () => {
    const { toPdfText } = await import('@/mocks/pdf');
    expect(toPdfText('Everyday Savings •••• 4821 – ₹1,500')).toBe(
      'Everyday Savings **** 4821 - INR 1,500',
    );
    const response = await fetch(`${API}/accounts/acc-1001/statements?month=2026-11`);
    expect(response.headers.get('Content-Type')).toBe('application/pdf');
    const text = new TextDecoder().decode(await response.arrayBuffer());
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('(Everyday Savings **** 4821 - 2026-11) Tj');
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
  });
});
