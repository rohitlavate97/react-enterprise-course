import { QueryClient } from '@tanstack/react-query';
import { http as mockHttp } from 'msw';
import { describe, expect, it } from 'vitest';
import { login } from '@/api/endpoints';
import { setAccessToken } from '@/api/tokenStore';
import { sessionEnded } from '@/app/sessionActions';
import { createAppStore } from '@/app/store';
import {
  allNotificationsRead,
  fetchNotifications,
  notificationRead,
  notificationReceived,
  selectNotifications,
  selectUnreadCount,
} from '@/features/notifications/notificationsSlice';
import { DEMO_PASSWORD } from '@/mocks/data';
import { server } from '@/mocks/node';

const newStore = () => createAppStore({ queryClient: new QueryClient() });

async function signIn() {
  const tokens = await login('arjun.mehta@opsconsole.dev', DEMO_PASSWORD);
  setAccessToken(tokens.accessToken, tokens.expiresIn);
}

describe('notifications slice', () => {
  it('adds items newest first and counts unread', () => {
    const store = newStore();
    store.dispatch(notificationReceived({ tone: 'info', title: 'First' }));
    store.dispatch(notificationReceived({ tone: 'success', title: 'Second' }));
    const titles = selectNotifications(store.getState()).map((item) => item.title);
    expect(titles[0]).toBe('Second'); // same millisecond is possible: check membership too
    expect(titles).toEqual(expect.arrayContaining(['First', 'Second']));
    expect(selectUnreadCount(store.getState())).toBe(2);
  });

  it('marks one or all as read; the memoised count recomputes only on change', () => {
    const store = newStore();
    store.dispatch(notificationReceived({ tone: 'info', title: 'A' }));
    store.dispatch(notificationReceived({ tone: 'info', title: 'B' }));
    const [first] = selectNotifications(store.getState());
    store.dispatch(notificationRead(first?.id ?? ''));
    expect(selectUnreadCount(store.getState())).toBe(1);
    store.dispatch(allNotificationsRead());
    expect(selectUnreadCount(store.getState())).toBe(0);

    const before = selectNotifications(store.getState());
    store.dispatch({ type: 'unrelated/action' });
    expect(selectNotifications(store.getState())).toBe(before);
  });

  it('loads the server inbox, keeping items already read here', async () => {
    await signIn();
    const store = newStore();
    await store.dispatch(fetchNotifications());
    expect(selectUnreadCount(store.getState())).toBe(2);
    store.dispatch(notificationRead('n-1'));
    await store.dispatch(fetchNotifications());
    expect(selectUnreadCount(store.getState())).toBe(1);
  });

  it('starts one request when fetched twice at once (condition)', async () => {
    await signIn();
    let requests = 0;
    server.use(
      mockHttp.get('/api/v1/notifications', () => {
        requests += 1;
      }),
    );
    const store = newStore();
    await Promise.all([store.dispatch(fetchNotifications()), store.dispatch(fetchNotifications())]);
    expect(requests).toBe(1);
  });

  it('records a failure message', async () => {
    const store = newStore(); // not signed in: 401, refresh impossible
    await store.dispatch(fetchNotifications());
    expect(store.getState().notifications.status).toBe('failed');
    expect(store.getState().notifications.error).toMatch(/session has expired|Missing/);
  });

  it('forgets everything when the session ends', () => {
    const store = newStore();
    store.dispatch(notificationReceived({ tone: 'info', title: 'Private' }));
    store.dispatch(sessionEnded());
    expect(selectNotifications(store.getState())).toEqual([]);
  });
});
