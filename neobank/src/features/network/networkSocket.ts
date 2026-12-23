import { z } from 'zod';
import type { components } from '@/api/schema';

export const RAILS = ['UPI', 'IMPS', 'NEFT', 'CARD'] as const;
export type Rail = (typeof RAILS)[number];

export const networkSampleDto = z.object({
  type: z.literal('sample'),
  at: z.iso.datetime(),
  rails: z.array(
    z.object({
      rail: z.enum(RAILS),
      successRatePercent: z.number(),
      p95LatencyMs: z.number().int(),
      perMinute: z.number().int(),
    }),
  ),
}) satisfies z.ZodType<components['schemas']['NetworkSample']>;
export type NetworkSample = z.infer<typeof networkSampleDto>;

/** Degraded below 97 % success or above 3 s at the 95th percentile. */
export function isDegraded(rail: NetworkSample['rails'][number]): boolean {
  return rail.successRatePercent < 97 || rail.p95LatencyMs > 3000;
}

export const HISTORY = 30;

export interface NetworkState {
  samples: readonly NetworkSample[];
}

/** Keeps the newest HISTORY samples; pure, so it is easy to test. */
export function addSample(state: NetworkState, sample: NetworkSample): NetworkState {
  return { samples: [...state.samples, sample].slice(-HISTORY) };
}

export function networkSocketUrl(origin = window.location.origin): string {
  return `${origin.replace(/^http/, 'ws')}/ws/network-status`;
}
