# AI-Assisted Implementation Notes

Both apps were built with Claude Code (Claude Opus) working step by step with the developer, who set the requirements, the folder structure, and each change of direction. This file records the decisions that were made, the mistakes caught along the way, and the known limitations.

## How the work went

1. **Backend core.** The `core` folder from an earlier Prisma/PostgreSQL project was adapted for Mongoose/MongoDB. Prisma error codes (`P2002`, `P2003`, `P2025`) were replaced with Mongo/Mongoose errors (`11000` duplicate key, `ValidationError`, `CastError`, `DocumentNotFoundError`), and a `ParseObjectIdPipe` was added. The developer then removed the parts the auth app doesn't need: audit, database helpers, the timezone interceptor, and the enums.
2. **Backend auth.** The refresh-token design (hashed opaque tokens, rotation, reuse detection) was modelled on another project of the developer's, and the data model was reduced to two collections, `users` and `sessions`, following the developer's diagram. The guards live in `core`, as the developer asked.
3. **Swagger** was added with the Nest CLI plugin.
4. **Frontend.** A React + Vite app was scaffolded first and then deleted at the developer's request (see below). The final app is Next.js and follows the developer's written specification.

## Decisions

| Decision | Why |
|---|---|
| Next.js route handlers act as a BFF and keep the tokens in HttpOnly cookies | Required by the spec, so client JavaScript never holds a token. The NestJS API stays a client-independent REST API |
| Cookie paths `/api` (access) and `/api/auth` (refresh) | Each cookie is only sent to the routes that need it. The refresh token never reaches pages or `/api/auth/me` |
| The access cookie lifetime is read from the JWT `exp` claim | The cookie expires exactly when the token does. The JWT is not verified there; NestJS does that |
| CSRF check: same-origin `Origin` header plus a custom `X-Requested-With` header | Simple and stateless, with no CSRF token store. A cross-site page can't send the custom header without a CORS preflight, which is never allowed |
| A refresh 401 is final; network errors and 5xx are not | A short backend outage doesn't sign the user out |
| Single-flight refresh (one shared promise) in the axios interceptor | Concurrent 401s would otherwise rotate the same refresh token twice, and the backend's reuse detection would then revoke the whole session |
| Session restored by calling `/api/auth/me` from `StoreProvider`; guards wait for `isInitialized` | No Redux persistence, and no flicker or early redirect |
| `makeStore()` called in `useState` inside `StoreProvider` | Avoids a shared store on the server |
| `server-only` imported in the cookie, CSRF and server-API modules | The build fails if a client component imports them |
| A backend error that has a `field` (e.g. duplicate `email`) is shown under that input | Field-level errors, as the spec asks |

## Backend changes made for the frontend

- **Added `POST /auth/logout`** (`{ refreshToken }`). It revokes that one session and is idempotent. The spec requires revoking the session on the backend, and no such endpoint existed. It is public because the access token may already be expired at logout, and holding the refresh token proves the session.
- **Port changed from 3000 to 4000**, in `.env` only. Next.js uses 3000 by default, and the spec's `API_URL` example uses 4000.
- CORS was **not** enabled. The browser never calls NestJS directly.

## Environment configuration

At the developer's request, every setting comes from environment variables and is validated at startup:

- **Backend:** a class-validator schema in `core/config/env.validation.ts` is passed to `ConfigModule.forRoot({ validate })`. Code reads values through `ConfigService<EnvironmentVariables, true>`, so they are typed. The earlier hard-coded fallbacks (`PORT ?? 3000`, 900 s, 30 days) were removed, because they hid a missing or mistyped variable. The bcrypt cost moved from a constant to `BCRYPT_SALT_ROUNDS`. The exception filter now gets a flag from `main.ts` instead of reading `process.env` itself.
- **Frontend:** a server-only zod schema in `core/config/env.ts` replaces the scattered `process.env` reads and the fallback refresh-cookie lifetime. It is parsed lazily, so `next build` doesn't need the runtime values.
- `.env.example` no longer ships `JWT_SECRET=change-me`. The value is empty, so the API won't start until a real secret of 32+ characters is set.

## Mistakes caught and corrected

- **Vite would not start** ("Cannot find native binding"). npm's own message blamed an optional-dependency bug, but the real cause was Node 22.11.0: rolldown's Windows binary needs Node 22.12 or newer, and npm silently skips optional dependencies whose `engines` don't match. Reinstalling could never fix it. The developer then switched to Next.js, which supports Node 20.9 and newer.
- **A stray root `package.json` and `node_modules`** had been created by an `npm install` run in the parent folder. They were confirmed unused (`auth-api` built and ran without them) and deleted.
- **A UTF-8 BOM in `.env`.** Writing the file from Windows PowerShell 5 added a BOM, which would have corrupted the first variable. The file was rewritten without one.
- **A Swagger example was missing.** The `/** @example */` comment wasn't picked up for one DTO field, so `@ApiProperty({ example })` is used there. This was found by inspecting the generated `/docs-json`.
- **The first `SignUpForm` draft had a broken condition** (`fieldErrorShown`) for hiding duplicate error messages. It was replaced with an explicit rule: a field error goes under its input, and the form-level error is cleared.
- **`aria-describedby` conflict.** The password hint and the error message both set it, and one overwrote the other. Fixed by adding a `hint` prop to `Input`, so one element describes the input.
- **Stale `.next/types`** still referenced the deleted starter `page.tsx` and made `tsc` fail. Clearing `.next` fixed it.
- **A timezone interceptor in the backend core** would have turned `ObjectId` values into `{}`. It was fixed, and later removed at the developer's request.

## Verification

Everything listed under **Verified** in [README.md](README.md) was checked with throwaway scripts:

- an HTTP client with a cookie jar that respects cookie paths and lifetimes (22 checks);
- headless Chrome driven over the DevTools protocol (20 checks, plus a single-flight check in dev mode, where StrictMode fires `/me` twice at the same time).

The backend used a 5-second access token so that expiry and refresh could be tested. The scripts aren't committed: the spec asked for verification, not a test suite.

## Known limitations

- **Two tabs refreshing at the same moment.** Single-flight only works within one tab. If two tabs refresh with the same token at the same instant, the second request looks like token reuse, and the backend revokes all sessions, so the user has to sign in again. Fixing this needs a grace period in the backend or cross-tab coordination such as `BroadcastChannel` or a lock.
- **The refresh cookie lifetime is configured, not reported.** The backend doesn't return the refresh token's expiry, so `REFRESH_TOKEN_MAX_AGE` must be kept equal to `JWT_REFRESH_EXPIRES_IN` by hand.
- **Password strength is only checked in the frontend.** The backend checks a length of 8 to 72 characters, but not the letter, number and special-character rules. A direct API call can bypass them. Adding the same rule to `SignupDto` would close this.
- **No rate limiting** on sign-in or sign-up.
- **The frontend shows English messages only.** The backend's Arabic messages are passed through but not displayed.
- **`x-forwarded-host` is trusted** by the CSRF check. Behind a proxy, that header must be set by the proxy, not by the client.
- **There is no server-side route protection** (for example a Next.js `proxy`). The protected page is a static shell, the guards run in the client, and all data comes from authenticated API calls.
