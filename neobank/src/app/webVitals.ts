import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from 'web-vitals';

export interface VitalsSample {
  name: Metric['name'];
  value: number;
  rating: Metric['rating'];
  /** The route, without query string or ids: "/accounts/:id". */
  page: string;
  id: string;
}

const queue: VitalsSample[] = [];

/** Route templates, so samples group by page and carry no account ids. */
export function pageTemplate(pathname: string): string {
  return pathname.replace(/\/accounts\/[^/]+/, '/accounts/:id');
}

function flush() {
  if (queue.length === 0) return;
  const body = JSON.stringify(queue.splice(0));
  // sendBeacon survives the page closing; fetch keepalive is the fallback.
  if (!navigator.sendBeacon('/api/v1/rum', new Blob([body], { type: 'application/json' }))) {
    void fetch('/api/v1/rum', { method: 'POST', body, keepalive: true }).catch(() => undefined);
  }
}

/**
 * Real-user monitoring of the Core Web Vitals (LCP, INP, CLS) plus FCP and
 * TTFB, measured in the customer's browser on the customer's device: the
 * numbers that matter, unlike a lab run on a developer laptop. Samples are
 * batched and sent when the page is hidden, the last moment that is reliably
 * reported, especially on mobile. Phase 18 sends them to the monitoring stack.
 */
export function reportWebVitals(): void {
  const record = (metric: Metric) => {
    const sample: VitalsSample = {
      name: metric.name,
      value:
        Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value) /
        (metric.name === 'CLS' ? 1000 : 1),
      rating: metric.rating,
      page: pageTemplate(window.location.pathname),
      id: metric.id,
    };
    queue.push(sample);
    // Demo builds expose the samples for the measurement scripts.
    if (import.meta.env.VITE_API_MOCKING === 'true') {
      ((window as { __vitals?: VitalsSample[] }).__vitals ??= []).push(sample);
    }
  };
  onLCP(record);
  onINP(record);
  onCLS(record);
  onFCP(record);
  onTTFB(record);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
}
