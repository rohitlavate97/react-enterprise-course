import { describe, expect, it } from 'vitest';
import { parseMoney } from '@/domain/money';
import { getFormatters } from '@/shared/format/formatters';

const inr = parseMoney('18425075.5', 'INR');
const usd = parseMoney('1520.1', 'USD');

describe('getFormatters', () => {
  it('groups by locale but takes the currency from the data', () => {
    expect(getFormatters('en-IN').money(inr)).toBe('₹1,84,25,075.50');
    expect(getFormatters('en-US').money(inr)).toBe('₹18,425,075.50');
    expect(getFormatters('en-IN').money(usd)).toBe('$1,520.10');
    expect(getFormatters('hi-IN').money(inr)).toBe('₹1,84,25,075.50'); // Latin digits by default
  });

  it('formats exactly: no float rounding, even past Number.MAX_SAFE_INTEGER', () => {
    const huge = parseMoney('90071992547409.93', 'INR');
    expect(getFormatters('en-IN').money(huge)).toBe('₹9,00,71,99,25,47,409.93');
  });

  it('signs moved amounts and compacts axis labels per locale', () => {
    const f = getFormatters('en-IN');
    expect(f.signedMoney(parseMoney('2346.5', 'INR'), 'debit')).toBe('-₹2,346.50');
    expect(f.signedMoney(parseMoney('95000', 'INR'), 'credit')).toBe('+₹95,000.00');
    expect(f.compactMoney(inr)).toBe('₹1.8Cr');
    expect(getFormatters('en-US').compactMoney(inr)).toBe('₹18.4M');
  });

  it('puts dates in the bank’s time zone, so a late-evening UTC time is the next Indian day', () => {
    const lateUtc = '2026-12-21T20:15:00Z';
    expect(getFormatters('en-IN').date(lateUtc)).toBe('22 Dec 2026');
    expect(getFormatters('en-US').date(lateUtc)).toBe('Dec 22, 2026');
    expect(getFormatters('en-US', 'UTC').date(lateUtc)).toBe('Dec 21, 2026');
  });

  it('never shifts a plain date or a month key, whatever the time zone', () => {
    expect(getFormatters('en-IN', 'America/Los_Angeles').date('2027-01-05')).toBe('5 Jan 2027');
    expect(getFormatters('en-IN', 'Pacific/Kiritimati').month('2026-09')).toBe('Sept 2026');
    expect(getFormatters('hi-IN').month('2026-12', 'long')).toBe('दिसंबर 2026');
  });

  it('reuses formatter instances per locale', () => {
    expect(getFormatters('en-IN')).toBe(getFormatters('en-IN'));
    expect(getFormatters('en-IN')).not.toBe(getFormatters('en-US'));
    expect(getFormatters('en-IN').percent('3.50')).toBe('3.5%');
  });
});
