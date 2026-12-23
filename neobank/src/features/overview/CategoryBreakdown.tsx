import { useTranslation } from 'react-i18next';
import { shareBasisPoints, type CategorySpend } from '@/domain/insights';
import { useFormatters } from '@/shared/i18n/LocaleContext';

/**
 * A ranked list with CSS bars: for "which category is biggest", this reads
 * better than a pie chart, needs no chart library, and is a real list for
 * screen readers. The bars are decorative; the text carries the numbers.
 */
export function CategoryBreakdown({
  items,
  labelledBy,
}: {
  items: readonly CategorySpend[];
  /** id of the heading that names the list */
  labelledBy?: string;
}) {
  const { t } = useTranslation();
  const format = useFormatters();
  const total = items.reduce((sum, item) => sum + item.total.minor, 0n);
  if (items.length === 0) return <p className="text-sm text-fg-muted">{t('insights.empty')}</p>;
  return (
    <ul aria-labelledby={labelledBy} className="flex flex-col gap-3">
      {items.map((item) => {
        const bp = shareBasisPoints(item.total.minor, total);
        return (
          <li key={item.category} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-medium">{t(`category.${item.category}`)}</span>
              <span className="amount">{format.money(item.total)}</span>
            </div>
            <div aria-hidden="true" className="h-2 rounded-full bg-surface-muted">
              <div className="h-2 rounded-full bg-accent" style={{ width: `${bp / 100}%` }} />
            </div>
            <span className="text-xs text-fg-muted">
              {t('insights.share', { percent: format.percent(String(bp / 100)) })}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
