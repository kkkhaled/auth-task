import 'server-only';
import type { NextRequest, NextResponse } from 'next/server';
import { forbiddenResponse } from '@/core/errors/bff-errors';
import type { ApiErrorBody } from '@/core/types/api.types';

/** Sent by the client axios instance (src/core/api/axios.ts). */
const CSRF_HEADER = 'x-requested-with';
const CSRF_HEADER_VALUE = 'XMLHttpRequest';

/**
 * CSRF protection for state-changing route handlers, on top of SameSite=Lax:
 * - the Origin header must match this app's host, and
 * - the custom X-Requested-With header must be present. A cross-site page
 *   can't send it without a CORS preflight, which this app never allows.
 * Returns a 403 response when the request is rejected, otherwise null.
 */
export function rejectCrossSiteRequest(request: NextRequest): NextResponse<ApiErrorBody> | null {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');

  let sameOrigin = false;
  try {
    sameOrigin = !!origin && !!host && new URL(origin).host === host;
  } catch {
    sameOrigin = false;
  }

  if (sameOrigin && request.headers.get(CSRF_HEADER) === CSRF_HEADER_VALUE) return null;
  return forbiddenResponse();
}
