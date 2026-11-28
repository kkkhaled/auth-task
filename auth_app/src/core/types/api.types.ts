export interface ApiMessage {
  english: string;
  arabic: string;
}

/** Success body of the NestJS backend and of the Next.js route handlers. */
export interface ApiResponse<T> {
  code: number;
  message: ApiMessage;
  data: T;
}

/** Mirrors ErrorType in auth-api (src/core/types/error-type.enum.ts). */
export type BackendErrorType =
  | 'APP_ERROR'
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'NOT_FOUND'
  | 'DATABASE_ERROR'
  | 'HTTP_ERROR'
  | 'INTERNAL_ERROR';

/** Error body sent by NestJS. Only read by the route handlers, never forwarded as is. */
export interface BackendErrorBody {
  code: number;
  type: BackendErrorType;
  message: ApiMessage;
  field?: string;
}

/**
 * Error body the route handlers send to the browser. `message` is always safe
 * to show: either an APP_ERROR message from NestJS or a common message.
 * `field` is only set when the error belongs to a form input (e.g. `email`).
 */
export interface ApiErrorBody {
  code: number;
  message: ApiMessage;
  field?: string;
}

/** A failed request, as the UI sees it. */
export interface ApiError {
  status?: number;
  message: string;
  field?: string;
}
