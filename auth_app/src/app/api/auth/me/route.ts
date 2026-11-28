import { NextResponse, type NextRequest } from 'next/server';
import { serverApi } from '@/core/api/server-api';
import { backendErrorResponse, unauthorizedResponse } from '@/core/errors/bff-errors';
import type { ApiResponse } from '@/core/types/api.types';
import { getAccessToken } from '@/core/utils/cookies';
import type { User } from '@/modules/auth/types/auth.types';

/**
 * Forwards the access token cookie as a Bearer token. A 401 here (missing or
 * expired access token) makes the client interceptor call /api/auth/refresh.
 */
export async function GET(request: NextRequest) {
  const accessToken = getAccessToken(request);
  if (!accessToken) return unauthorizedResponse();

  try {
    const { data } = await serverApi.get<ApiResponse<User>>('/auth/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    return NextResponse.json<ApiResponse<User>>(data);
  } catch (error) {
    return backendErrorResponse(error);
  }
}
