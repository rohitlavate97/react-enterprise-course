import { useEffect, useState } from 'react';
import { backoffDelay } from '@/realtime/backoff';
import type { ConnectionStatus } from '@/realtime/eventStream';
import {
  addSample,
  networkSampleDto,
  networkSocketUrl,
  RAILS,
  type NetworkState,
} from '@/features/network/networkSocket';

/**
 * A WebSocket, because the conversation goes both ways: after connecting,
 * the client tells the server which payment rails it wants. WebSocket has no
 * built-in reconnect (EventSource does), so this hook reconnects with backoff.
 * While `paused`, messages are still received but not shown, so resuming is
 * instant and the history stays complete.
 */
export function useNetworkStatus(paused: boolean) {
  const [state, setState] = useState<NetworkState>({ samples: [] });
  const [shown, setShown] = useState<NetworkState>({ samples: [] });
  const [status, setStatus] = useState<ConnectionStatus>('connecting');

  useEffect(() => {
    let socket: WebSocket | null = null;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let closed = false;

    function connect() {
      const next = new WebSocket(networkSocketUrl());
      socket = next;
      next.addEventListener('open', () => {
        attempt = 0;
        setStatus('live');
        next.send(JSON.stringify({ type: 'subscribe', rails: RAILS }));
      });
      next.addEventListener('message', (event: MessageEvent) => {
        if (typeof event.data !== 'string') return;
        let json: unknown;
        try {
          json = JSON.parse(event.data);
        } catch {
          return;
        }
        const sample = networkSampleDto.safeParse(json);
        if (sample.success) setState((current) => addSample(current, sample.data));
      });
      next.addEventListener('close', () => {
        if (closed) return;
        setStatus('reconnecting');
        timer = setTimeout(connect, backoffDelay(attempt));
        attempt += 1;
      });
    }
    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      socket?.close();
    };
  }, []);

  // Adjusting state during render: show the latest samples unless paused.
  if (!paused && shown !== state) setShown(state);

  return { samples: shown.samples, status };
}
