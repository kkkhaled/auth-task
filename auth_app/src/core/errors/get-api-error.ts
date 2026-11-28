import { isAxiosError } from 'axios';
import type { ApiError, ApiErrorBody } from '@/core/types/api.types';
import { ERROR_MESSAGES, isApiMessage } from './error-messages';

/**
 * User-facing message, field and status of a failed request to the route
 * handlers. Their message is used as is (they only send safe messages); no
 * response means a network error, and a body without a message (e.g. an HTML
 * error page) gets the generic message.
 */
export function getApiError(error: unknown): ApiError {
  if (!isAxiosError<Partial<ApiErrorBody>>(error)) {
    return { message: ERROR_MESSAGES.generic.english };
  }
  if (!error.response) {
    return { message: ERROR_MESSAGES.network.english };
  }

  const { status, data } = error.response;
  return {
    status,
    message: isApiMessage(data?.message) ? data.message.english : ERROR_MESSAGES.generic.english,
    field: typeof data?.field === 'string' ? data.field : undefined,
  };
}
