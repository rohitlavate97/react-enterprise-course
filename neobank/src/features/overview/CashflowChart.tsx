import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis } from 'recharts';
import { useTranslation } from 'react-i18next';
import type { AccountInsights } from '@/domain/insights';
import { moneyFromMinor, toDecimalString } from '@/domain/money';
import { useFormatters } from '@/shared/i18n/LocaleContext';

/**
 * Recharts, loaded lazily (React.lazy in InsightsPanel): the library is most of
 * the weight of this screen, and nobody needs it to read their balance.
 *
 * Money becomes a float here, and ONLY here: bar heights are pixels. Every
 * label and tooltip is formatted from the exact values.
 */
export default function CashflowChart({ insights }: { insights: AccountInsights }) {
  const { t } = useTranslation();
  const format = useFormatters();
  const rows = insights.monthly.map((m) => ({
    label: format.month(m.month),
    moneyIn: Number(toDecimalString(m.moneyIn)),
    moneyOut: Number(toDecimalString(m.moneyOut)),
    exact: m,
  }));
  const axisMoney = (value: number) =>
    format.compactMoney(moneyFromMinor(BigInt(Math.round(value * 100)), insights.currency));

  return (
    <BarChart
      responsive
      data={rows}
      style={{ width: '100%', height: 260 }}
      margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
      // Keyboard support from Recharts: arrow keys move the tooltip between months.
      accessibilityLayer
    >
      <CartesianGrid vertical={false} stroke="var(--nb-line)" />
      <XAxis
        dataKey="label"
        tickLine={false}
        axisLine={false}
        tick={{ fill: 'var(--nb-fg-muted)' }}
      />
      <YAxis
        tickFormatter={axisMoney}
        tickLine={false}
        axisLine={false}
        width={72}
        tick={{ fill: 'var(--nb-fg-muted)' }}
      />
      <Tooltip
        cursor={{ fill: 'var(--nb-surface-muted)' }}
        contentStyle={{
          background: 'var(--nb-surface)',
          border: '1px solid var(--nb-line)',
          borderRadius: 8,
          color: 'var(--nb-fg)',
        }}
        formatter={(_value, name, item) => {
          const exact = (item.payload as (typeof rows)[number]).exact;
          return [
            format.money(name === 'moneyIn' ? exact.moneyIn : exact.moneyOut),
            t(`insights.${name as 'moneyIn' | 'moneyOut'}`),
          ];
        }}
      />
      <Legend
        formatter={(name: string) => t(`insights.${name as 'moneyIn' | 'moneyOut'}`)}
        wrapperStyle={{ color: 'var(--nb-fg-muted)', fontSize: 13 }}
      />
      <Bar dataKey="moneyIn" fill="var(--nb-chart-in)" radius={[4, 4, 0, 0]} />
      <Bar dataKey="moneyOut" fill="var(--nb-chart-out)" radius={[4, 4, 0, 0]} />
    </BarChart>
  );
}
