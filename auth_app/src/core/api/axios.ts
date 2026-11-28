import axios from 'axios';

/**
 * Browser → Next.js route handlers. The HttpOnly auth cookies are sent
 * automatically (same origin); JavaScript never sees the tokens.
 * Errors are read with getApiError (src/core/errors/get-api-error.ts).
 */
export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    // Required by the CSRF check in the route handlers (src/core/utils/csrf.ts).
    'X-Requested-With': 'XMLHttpRequest',
  },
});
