import 'server-only';
import { z } from 'zod';

/**
 * Server-only environment variables. None of them use the NEXT_PUBLIC_ prefix,
 * so they are never inlined into the browser bundle.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  /** NestJS backend (auth-api) base URL. */
  API_URL: z.url(),
  /** Refresh cookie lifetime in seconds. Must equal the backend's JWT_REFRESH_EXPIRES_IN. */
  REFRESH_TOKEN_MAX_AGE: z.coerce.number().int().positive(),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

/**
 * Parsed on first use rather than at import time, so `next build` does not
 * need the runtime variables. A missing or invalid value throws with a clear
 * message the first time a route handler runs.
 */
export function getEnv(): Env {
  if (cached) return cached;

  const result = envSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    API_URL: process.env.API_URL,
    REFRESH_TOKEN_MAX_AGE: process.env.REFRESH_TOKEN_MAX_AGE,
  });
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${details}`);
  }

  cached = result.data;
  return cached;
}
