import 'server-only';
import { isAxiosError } from 'axios';
import { NextResponse } from 'next/server';
import type { ApiErrorBody, ApiMessage, BackendErrorBody } from '@/core/types/api.types';
import { ERROR_MESSAGES, isApiMessage } from './error-messages';

export function errorResponse(
  status: number,
  message: ApiMessage,
  field?: string,
): NextResponse<ApiErrorBody> {
  return NextResponse.json({ code: status, message, ...(field ? { field } : {}) }, { status });
}

export function unauthorizedResponse(): NextResponse<ApiErrorBody> {
  return errorResponse(401, ERROR_MESSAGES.unauthorized);
}

export function forbiddenResponse(): NextResponse<ApiErrorBody> {
  return errorResponse(403, ERROR_MESSAGES.forbidden);
}

/** An AppException (or duplicate value) from NestJS: its message is written for users. */
function isBackendAppError(data: unknown): data is BackendErrorBody {
  return (
    typeof data === 'object' &&
    data !== null &&
    (data as BackendErrorBody).type === 'APP_ERROR' &&
    isApiMessage((data as BackendErrorBody).message)
  );
}

/**
 * Turns a failed NestJS call into a response that is safe for the browser:
 * - APP_ERROR: the backend's message and field are passed through.
 * - Anything else (validation, database, internal, unknown shape): the
 *   generic message, without field details. The status code is kept, but it
 *   never decides the message. Form validation messages come from zod.
 * - No response (backend down, timeout): 503 "service unavailable".
 * Only the status, route and error code are logged, never request data or tokens.
 */
export function backendErrorResponse(error: unknown): NextResponse<ApiErrorBody> {
  if (isAxiosError(error) && error.response) {
    const { status, data } = error.response;
    if (status >= 500) console.error(`[bff] backend responded ${status} for ${error.config?.url}`);

    if (isBackendAppError(data)) return errorResponse(status, data.message, data.field);
    return errorResponse(status, ERROR_MESSAGES.generic);
  }

  const reason = isAxiosError(error) ? error.code : error instanceof Error ? error.message : 'unknown';
  console.error(`[bff] backend unreachable: ${reason}`);
  return errorResponse(503, ERROR_MESSAGES.serviceUnavailable);
}
