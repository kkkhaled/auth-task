import { NextResponse, type NextRequest } from 'next/server';
import { serverApi } from '@/core/api/server-api';
import type { ApiResponse } from '@/core/types/api.types';
import { clearAuthCookies, getRefreshToken } from '@/core/utils/cookies';
import { rejectCrossSiteRequest } from '@/core/utils/csrf';

/**
 * Revokes the session on the backend, then clears both cookies.
 * The cookies are cleared even when the backend call fails, so the user is
 * always signed out of this browser.
 */
export async function POST(request: NextRequest) {
  const rejected = rejectCrossSiteRequest(request);
  if (rejected) return rejected;

  const refreshToken = getRefreshToken(request);
  if (refreshToken) {
    try {
      await serverApi.post('/auth/logout', { refreshToken });
    } catch {
      console.error('[bff] backend logout failed; clearing cookies anyway');
    }
  }

  const response = NextResponse.json<ApiResponse<null>>({
    code: 200,
    message: { english: 'Logged out successfully', arabic: 'تم تسجيل الخروج بنجاح' },
    data: null,
  });
  clearAuthCookies(response);
  return response;
}
