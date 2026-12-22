import {
  createEntityAdapter,
  createSelector,
  createSlice,
  nanoid,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { listNotifications } from '@/api/endpoints';
import type { components } from '@/api/schema';
import { ApiError } from '@/api/errors';
import { createAppAsyncThunk } from '@/app/hooks';
import { sessionEnded } from '@/app/sessionActions';
import type { RootState } from '@/app/store';

export type InboxTone = 'info' | 'success' | 'warning' | 'error';

/** Plain, serialisable data: ISO strings, not Date objects. */
export interface InboxItem {
  id: string;
  at: string;
  title: string;
  body?: string;
  tone: InboxTone;
  read: boolean;
}

/**
 * Normalised state: { ids: [...], entities: { [id]: item } }. Lookups by id
 * are O(1), each item is stored once, and the adapter's CRUD reducers and
 * selectors come free. sortComparer keeps `ids` newest first.
 */
const adapter = createEntityAdapter<InboxItem>({
  sortComparer: (a, b) => b.at.localeCompare(a.at),
});

interface InboxMeta {
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState = adapter.getInitialState<InboxMeta>({ status: 'idle', error: null });

type ServerNotification = components['schemas']['ServerNotification'];

export const fetchNotifications = createAppAsyncThunk<
  ServerNotification[],
  undefined,
  { rejectValue: string }
>(
  'notifications/fetch',
  async (_, { signal, rejectWithValue }) => {
    try {
      return await listNotifications(signal);
    } catch (error) {
      return rejectWithValue(
        error instanceof ApiError ? error.message : 'Notifications could not be loaded.',
      );
    }
  },
  {
    // Not while a fetch is running: Strict Mode's double effect, or two
    // components asking at once, start ONE request.
    condition: (_, { getState }) => getState().notifications.status !== 'loading',
  },
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notificationReceived: {
      // Immer: "mutating" the draft produces a new immutable state.
      reducer: (state, action: PayloadAction<InboxItem>) => {
        adapter.addOne(state, action.payload);
      },
      // prepare() keeps id and time generation out of components and reducers.
      prepare: (input: { title: string; body?: string; tone: InboxTone }) => ({
        payload: { ...input, id: nanoid(), at: new Date().toISOString(), read: false },
      }),
    },
    notificationRead: (state, action: PayloadAction<string>) => {
      adapter.updateOne(state, { id: action.payload, changes: { read: true } });
    },
    allNotificationsRead: (state) => {
      adapter.updateMany(
        state,
        state.ids.map((id) => ({ id, changes: { read: true } })),
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // Merge, keeping items already read here (the mock API has no "mark read" endpoint).
        adapter.upsertMany(
          state,
          action.payload.map((item) => ({
            ...item,
            read: item.read || state.entities[item.id]?.read === true,
          })),
        );
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Notifications could not be loaded.';
      })
      .addCase(sessionEnded, () => initialState);
  },
});

export const { notificationReceived, notificationRead, allNotificationsRead } =
  notificationsSlice.actions;
export const notificationsReducer = notificationsSlice.reducer;

export const { selectAll: selectNotifications, selectById: selectNotificationById } =
  adapter.getSelectors<RootState>((state) => state.notifications);

/** Memoised: recomputed only when the items change, not on every dispatch. */
export const selectUnreadCount = createSelector(
  [selectNotifications],
  (items) => items.filter((item) => !item.read).length,
);
