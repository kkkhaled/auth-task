import { isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ERROR_MESSAGES } from '@/core/errors/error-messages';
import { notifyInfo } from '@/core/notifications/notifications.slice';
import type { AppStore } from '@/core/store/store';
import { sessionExpired } from '@/modules/auth/store/auth.slice';
import { api } from './axios';

/** A 401 from these endpoints means bad credentials or a dead session, never "refresh and retry". */
const NO_REFRESH_URLS = ['/auth/signin', '/auth/signup', '/auth/refresh', '/auth/logout'];

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

let refreshInFlight: Promise<boolean> | null = null;

/**
 * Single-flight refresh: concurrent 401s share one /auth/refresh call.
 * Resolves true when refreshed, false when the session is definitively gone
 * (401); rejects on network/server errors so the session isn't dropped for them.
 */
function refreshSession(): Promise<boolean> {
  refreshInFlight ??= api
    .post('/auth/refresh')
    .then(
      () => true,
      (error: unknown) => {
        if (isAxiosError(error) && error.response?.status === 401) return false;
        throw error;
      },
    )
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

/** Registers the refresh-and-retry interceptor. Returns a cleanup function. */
export function setupInterceptors(store: AppStore): () => void {
  const id = api.interceptors.response.use(undefined, async (error: unknown) => {
    if (!isAxiosError(error)) throw error;

    const config = error.config as RetriableConfig | undefined;
    const shouldRefresh =
      error.response?.status === 401 &&
      !!config &&
      !config._retried &&
      !NO_REFRESH_URLS.some((url) => config.url?.startsWith(url));
    if (!shouldRefresh) throw error;

    config._retried = true; // retry the original request only once
    const refreshed = await refreshSession();
    if (!refreshed) {
      // The refresh route already cleared the cookies; AuthGuard redirects to /signin.
      // Only explain it to a user who was signed in, not to a guest loading the app.
      const wasSignedIn = store.getState().auth.isAuthenticated;
      store.dispatch(sessionExpired());
      if (wasSignedIn) store.dispatch(notifyInfo(ERROR_MESSAGES.sessionExpired.english));
      throw error;
    }

    return api(config);
  });

  return () => api.interceptors.response.eject(id);
}
