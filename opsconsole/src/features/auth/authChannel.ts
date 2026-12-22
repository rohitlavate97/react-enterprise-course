/**
 * Cross-tab session events over BroadcastChannel: same-origin tabs only, and
 * the sender does not receive its own messages. Signing out in one tab must
 * sign out every tab: the other tabs still hold a valid access token in
 * memory for up to 15 minutes.
 */
const CHANNEL_NAME = 'opsconsole:auth';

interface SignedOutMessage {
  type: 'signed-out';
}

function isSignedOutMessage(value: unknown): value is SignedOutMessage {
  return (
    typeof value === 'object' && value !== null && 'type' in value && value.type === 'signed-out'
  );
}

let channel: BroadcastChannel | null = null;
function getChannel(): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  channel ??= new BroadcastChannel(CHANNEL_NAME);
  return channel;
}

export function announceSignOut(): void {
  getChannel()?.postMessage({ type: 'signed-out' } satisfies SignedOutMessage);
}

export function onSignOutElsewhere(listener: () => void): () => void {
  const current = getChannel();
  if (!current) return () => undefined;
  // Validate: anything on this origin can post to the channel.
  const handleMessage = (event: MessageEvent<unknown>) => {
    if (isSignedOutMessage(event.data)) listener();
  };
  current.addEventListener('message', handleMessage);
  return () => {
    current.removeEventListener('message', handleMessage);
  };
}

export { CHANNEL_NAME as AUTH_CHANNEL_NAME };
