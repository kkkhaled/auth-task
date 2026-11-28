import { configureStore } from '@reduxjs/toolkit';
import notificationsReducer from '@/core/notifications/notifications.slice';
import authReducer from '@/modules/auth/store/auth.slice';

/** A new store per browser session (StoreProvider), never a server-side singleton. */
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      notifications: notificationsReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
