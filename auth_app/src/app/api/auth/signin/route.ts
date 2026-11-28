import { NextResponse, type NextRequest } from 'next/server';
import { readJsonBody, serverApi } from '@/core/api/server-api';
import { backendErrorResponse } from '@/core/errors/bff-errors';
import type { ApiResponse } from '@/core/types/api.types';
import { setAuthCookies } from '@/core/utils/cookies';
import { rejectCrossSiteRequest } from '@/core/utils/csrf';
import type { AuthUserData, BackendAuthData } from '@/modules/auth/types/auth.types';

export async function POST(request: NextRequest) {
  const rejected = rejectCrossSiteRequest(request);
  if (rejected) return rejected;

  try {
    const { data } = await serverApi.post<ApiResponse<BackendAuthData>>(
      '/auth/signin',
      await readJsonBody(request),
    );

    const response = NextResponse.json<ApiResponse<AuthUserData>>({
      code: data.code,
      message: data.message,
      data: { user: data.data.user },
    });
    setAuthCookies(response, data.data);
    return response;
  } catch (error) {
    return backendErrorResponse(error);
  }
}
