import type { ApiMessage } from '@/core/types/api.types';

/**
 * Frontend-owned messages. User-facing error messages normally come from the
 * backend (APP_ERROR); these are only used when there is none:
 * - `generic`: any backend error that isn't an APP_ERROR (technical,
 *   validation, unknown). Form validation messages come from zod instead.
 * - the others: situations the route handlers or the browser detect
 *   themselves, where the backend never answered.
 * Shared by the server and the browser, so the wording lives in one place.
 */
export const ERROR_MESSAGES = {
  generic: {
    english: 'Something went wrong. Please try again.',
    arabic: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.',
  },
  /** The browser couldn't reach the route handlers. */
  network: {
    english: 'Unable to connect. Please check your internet connection.',
    arabic: 'تعذر الاتصال. يرجى التحقق من اتصالك بالإنترنت.',
  },
  /** The route handlers couldn't reach the backend. */
  serviceUnavailable: {
    english: 'The service is temporarily unavailable. Please try again later.',
    arabic: 'الخدمة غير متاحة مؤقتاً. يرجى المحاولة لاحقاً.',
  },
  /** No session cookie on a request that needs one. */
  unauthorized: {
    english: 'Please sign in to continue.',
    arabic: 'يرجى تسجيل الدخول للمتابعة.',
  },
  /** Rejected by the CSRF check. */
  forbidden: {
    english: 'You are not allowed to perform this action.',
    arabic: 'غير مسموح لك بتنفيذ هذا الإجراء.',
  },
  /** The refresh token was rejected while the user was signed in. */
  sessionExpired: {
    english: 'Your session has expired. Please sign in again.',
    arabic: 'انتهت جلستك. يرجى تسجيل الدخول مرة أخرى.',
  },
  /** Logout request failed; the local state is cleared anyway. */
  signedOutLocally: {
    english: 'You have been signed out on this device.',
    arabic: 'تم تسجيل خروجك على هذا الجهاز.',
  },
} satisfies Record<string, ApiMessage>;

export function isApiMessage(value: unknown): value is ApiMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as ApiMessage).english === 'string' &&
    typeof (value as ApiMessage).arabic === 'string'
  );
}
