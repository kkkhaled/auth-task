import { NextResponse, type NextRequest } from 'next/server';
import { serverApi } from '@/core/api/server-api';
import { backendErrorResponse, unauthorizedResponse } from '@/core/errors/bff-errors';
import type { ApiResponse } from '@/core/types/api.types';
import { clearAuthCookies, getRefreshToken, setAuthCookies } from '@/core/utils/cookies';
import { rejectCrossSiteRequest } from '@/core/utils/csrf';
import type { AuthTokens } from '@/modules/auth/types/auth.types';

/**
 * Exchanges the refresh token cookie for a new token pair.
 * A 401 is definitive (missing, expired, revoked or reused token), so the
 * cookies are cleared. Network or 5xx errors keep the cookies so the client
 * can try again later.
 */
export async function POST(request: NextRequest) {
  const rejected = rejectCrossSiteRequest(request);
  if (rejected) return rejected;

  const refreshToken = getRefreshToken(request);
  if (!refreshToken) {
    const response = unauthorizedResponse();
    clearAuthCookies(response);
    return response;
  }

  try {
    const { data } = await serverApi.post<ApiResponse<AuthTokens>>('/auth/refresh', {
      refreshToken,
    });

    const response = NextResponse.json<ApiResponse<null>>({
      code: data.code,
      message: data.message,
      data: null,
    });
    setAuthCookies(response, data.data);
    return response;
  } catch (error) {
    const response = backendErrorResponse(error);
    if (response.status === 401) clearAuthCookies(response);
    return response;
  }
}
