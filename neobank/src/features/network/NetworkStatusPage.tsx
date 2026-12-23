import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isDegraded, RAILS, type NetworkSample, type Rail } from '@/features/network/networkSocket';
import { useNetworkStatus } from '@/features/network/useNetworkStatus';
import { LiveStatus } from '@/realtime/LiveStatus';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { PageHeading } from '@/shared/ui/PageHeading';

/** A decorative sparkline of the success rate; the numbers are in text beside it. */
function Sparkline({ values }: { values: readonly number[] }) {
  if (values.length < 2) return <div className="h-10" />;
  const min = Math.min(...values, 90);
  const max = 100;
  const points = values
    .map(
      (v, i) =>
        `${String((i / (values.length - 1)) * 100)},${String(40 - ((v - min) / (max - min)) * 36)}`,
    )
    .join(' ');
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" className="h-10 w-full">
      <polyline
        points={points}
        fill="none"
        stroke="var(--nb-chart-in)"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function NetworkStatusPage() {
  const { t } = useTranslation();
  const format = useFormatters();
  const [paused, setPaused] = useState(false);
  const { samples, status } = useNetworkStatus(paused);
  const latest = samples.at(-1);

  // Announce CHANGES of state ("IMPS is now Degraded"), never every sample: a
  // live region that speaks every second makes a page unusable with a screen reader.
  const previous = samples.at(-2);
  const changes = latest && previous ? describeChanges(previous, latest) : [];
  const [announcement, setAnnouncement] = useState('');
  const message = changes
    .map(({ rail, degraded }) =>
      t('network.changed', {
        rail: t(`network.rail.${rail}`),
        state: t(degraded ? 'network.degraded' : 'network.operational'),
      }),
    )
    .join(' ');
  if (message && message !== announcement) setAnnouncement(message);

  return (
    <div className="flex flex-col gap-6">
      <PageHeading title={t('network.title')}>
        <div className="flex items-center gap-3">
          <LiveStatus status={status} />
          {/* WCAG 2.2.2: content that updates automatically can be paused. */}
          <Button
            variant="secondary"
            aria-pressed={paused}
            onClick={() => {
              setPaused((p) => !p);
            }}
          >
            {paused ? t('network.resume') : t('network.pause')}
          </Button>
        </div>
      </PageHeading>
      <p className="text-fg-muted">{t('network.intro')}</p>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {!latest ? (
        <p className="text-fg-muted">{t('network.waiting')}</p>
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {RAILS.map((rail) => {
              const data = latest.rails.find((r) => r.rail === rail);
              if (!data) return null;
              const degraded = isDegraded(data);
              return (
                <li key={rail}>
                  <Card className="flex flex-col gap-3 p-5">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold">{t(`network.rail.${rail}`)}</h2>
                      <Badge tone={degraded ? 'negative' : 'positive'}>
                        {t(degraded ? 'network.degraded' : 'network.operational')}
                      </Badge>
                    </div>
                    <dl className="grid grid-cols-2 gap-2 text-sm">
                      <dt className="text-fg-muted">{t('network.success')}</dt>
                      <dd className="amount text-right font-medium">
                        {format.percent(String(data.successRatePercent))}
                      </dd>
                      <dt className="text-fg-muted">{t('network.latency')}</dt>
                      <dd className="amount text-right font-medium">
                        {new Intl.NumberFormat(format.locale, {
                          style: 'unit',
                          unit: 'second',
                          maximumFractionDigits: 1,
                        }).format(data.p95LatencyMs / 1000)}
                      </dd>
                      <dt className="text-fg-muted">{t('network.perMinute')}</dt>
                      <dd className="amount text-right font-medium">
                        {format.number(data.perMinute)}
                      </dd>
                    </dl>
                    <Sparkline values={history(samples, rail)} />
                  </Card>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-fg-muted">
            {paused ? `${t('network.paused')} · ` : ''}
            {t('network.updated', { time: format.dateTime(latest.at) })}
          </p>
        </>
      )}
    </div>
  );
}

function history(samples: readonly NetworkSample[], rail: Rail): number[] {
  return samples.flatMap((s) =>
    s.rails.filter((r) => r.rail === rail).map((r) => r.successRatePercent),
  );
}

function describeChanges(before: NetworkSample, after: NetworkSample) {
  return after.rails.flatMap((rail) => {
    const old = before.rails.find((r) => r.rail === rail.rail);
    if (!old || isDegraded(old) === isDegraded(rail)) return [];
    return [{ rail: rail.rail, degraded: isDegraded(rail) }];
  });
}
