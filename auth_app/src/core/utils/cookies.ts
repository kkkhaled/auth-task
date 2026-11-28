import 'server-only';
import type { NextRequest, NextResponse } from 'next/server';
import { getEnv } from '@/core/config/env';
import type { AuthTokens } from '@/modules/auth/types/auth.types';

const ACCESS_TOKEN_COOKIE = 'access_token';
const REFRESH_TOKEN_COOKIE = 'refresh_token';

/** The access token is only needed by the route handlers under /api. */
const ACCESS_TOKEN_PATH = '/api';
/** The refresh token is only needed by /api/auth/refresh and /api/auth/logout. */
const REFRESH_TOKEN_PATH = '/api/auth';

/** Only used if the access token has no readable `exp` claim. */
const FALLBACK_ACCESS_TOKEN_MAX_AGE = 15 * 60;

function baseOptions() {
  return {
    httpOnly: true,
    secure: getEnv().NODE_ENV === 'production',
    sameSite: 'lax',
  } as const;
}

/** Seconds until the JWT `exp` claim. The token is not verified here; NestJS does that. */
function secondsUntilExpiry(jwt: string): number | null {
  try {
    const payload: unknown = JSON.parse(
      Buffer.from(jwt.split('.')[1], 'base64url').toString('utf8'),
    );
    if (payload && typeof payload === 'object' && 'exp' in payload) {
      const exp = Number(payload.exp);
      if (Number.isFinite(exp)) return Math.max(0, exp - Math.floor(Date.now() / 1000));
    }
  } catch {
    // Fall through to the fallback lifetime.
  }
  return null;
}

export function setAuthCookies(response: NextResponse, tokens: AuthTokens): void {
  response.cookies.set(ACCESS_TOKEN_COOKIE, tokens.accessToken, {
    ...baseOptions(),
    path: ACCESS_TOKEN_PATH,
    maxAge: secondsUntilExpiry(tokens.accessToken) ?? FALLBACK_ACCESS_TOKEN_MAX_AGE,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, tokens.refreshToken, {
    ...baseOptions(),
    path: REFRESH_TOKEN_PATH,
    // The refresh token is opaque, so its lifetime comes from REFRESH_TOKEN_MAX_AGE.
    maxAge: getEnv().REFRESH_TOKEN_MAX_AGE,
  });
}

/** A cookie is only removed when the path matches the one it was set with. */
export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set(ACCESS_TOKEN_COOKIE, '', {
    ...baseOptions(),
    path: ACCESS_TOKEN_PATH,
    maxAge: 0,
  });
  response.cookies.set(REFRESH_TOKEN_COOKIE, '', {
    ...baseOptions(),
    path: REFRESH_TOKEN_PATH,
    maxAge: 0,
  });
}

export function getAccessToken(request: NextRequest): string | undefined {
  return request.cookies.get(ACCESS_TOKEN_COOKIE)?.value || undefined;
}

export function getRefreshToken(request: NextRequest): string | undefined {
  return request.cookies.get(REFRESH_TOKEN_COOKIE)?.value || undefined;
}
