import { ws } from 'msw';
import type { components } from '@/api/schema';

type Sample = components['schemas']['NetworkSample'];
type Rail = Sample['rails'][number]['rail'];

/** Any origin: ws://localhost:5175 in development, ws://localhost:3000 in tests. */
export const networkStatus = ws.link('ws://*/ws/network-status');

let intervalMs = 1000;
export function setNetworkSampleInterval(ms: number): void {
  intervalMs = ms;
}

const BASE: Record<Rail, { success: number; p95: number; perMinute: number }> = {
  UPI: { success: 99.4, p95: 820, perMinute: 1840 },
  IMPS: { success: 98.9, p95: 1350, perMinute: 410 },
  NEFT: { success: 99.8, p95: 2900, perMinute: 120 },
  CARD: { success: 99.1, p95: 640, perMinute: 960 },
};

/** Deterministic pseudo-random wobble (no Math.random: reproducible demos and tests). */
function wobble(tick: number, seed: number): number {
  const x = Math.sin(tick * 12.9898 + seed * 78.233) * 43_758.5453;
  return x - Math.floor(x) - 0.5;
}

export function sampleAt(tick: number, now = new Date()): Sample {
  const rails = (Object.keys(BASE) as Rail[]).map((rail, i) => {
    const base = BASE[rail];
    // Every 40th tick IMPS has a short incident, so the dashboard has something to show.
    const incident = rail === 'IMPS' && tick % 40 >= 30;
    return {
      rail,
      successRatePercent:
        Math.round((incident ? 91.5 : base.success + wobble(tick, i) * 0.6) * 10) / 10,
      p95LatencyMs: Math.round((incident ? 4200 : base.p95) * (1 + wobble(tick, i + 9) * 0.2)),
      perMinute: Math.round(base.perMinute * (1 + wobble(tick, i + 20) * 0.1)),
    };
  });
  return { type: 'sample', at: now.toISOString(), rails };
}

/**
 * A WebSocket, not SSE, because the client talks back: it subscribes to
 * the rails it wants, and the server only sends those.
 */
export const networkStatusHandler = networkStatus.addEventListener('connection', ({ client }) => {
  let tick = 0;
  let wanted: readonly Rail[] = ['UPI', 'IMPS', 'NEFT', 'CARD'];
  client.addEventListener('message', (event) => {
    if (typeof event.data !== 'string') return;
    try {
      const message = JSON.parse(event.data) as { type?: string; rails?: Rail[] };
      if (message.type === 'subscribe' && Array.isArray(message.rails)) wanted = message.rails;
    } catch {
      // Ignore malformed client messages, as a real server would (after logging).
    }
  });
  const timer = setInterval(() => {
    tick += 1;
    const sample = sampleAt(tick);
    client.send(
      JSON.stringify({ ...sample, rails: sample.rails.filter((r) => wanted.includes(r.rail)) }),
    );
  }, intervalMs);
  client.addEventListener('close', () => {
    clearInterval(timer);
  });
});
