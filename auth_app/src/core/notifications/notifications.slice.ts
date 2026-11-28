import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
}

interface NotificationsState {
  items: Notification[];
}

/** Older alerts are dropped beyond this, so a burst of errors can't flood the screen. */
const MAX_VISIBLE = 3;

const initialState: NotificationsState = { items: [] };

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    notify: {
      reducer(state, action: PayloadAction<Notification>) {
        // The same message twice in a row (e.g. a double click) is shown once.
        const last = state.items.at(-1);
        if (last?.type === action.payload.type && last.message === action.payload.message) return;

        state.items.push(action.payload);
        if (state.items.length > MAX_VISIBLE) state.items.shift();
      },
      prepare(type: NotificationType, message: string) {
        return { payload: { id: nanoid(), type, message } };
      },
    },
    dismissNotification(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { notify, dismissNotification } = notificationsSlice.actions;

export const notifySuccess = (message: string) => notify('success', message);
export const notifyError = (message: string) => notify('error', message);
export const notifyInfo = (message: string) => notify('info', message);

export default notificationsSlice.reducer;
