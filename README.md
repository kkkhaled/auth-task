# Full Stack Auth

Sign up, sign in, and session handling with refresh tokens.

| Folder | What it is | Port |
|---|---|---|
| [`auth-api/`](auth-api) | NestJS REST API with MongoDB (Mongoose) | 4000 |
| [`auth_app/`](auth_app) | Next.js 16 app (App Router). Its route handlers act as a Backend for Frontend (BFF) | 3000 |

The browser only talks to Next.js. Next.js calls NestJS from the server and keeps both tokens in **HttpOnly cookies**, so JavaScript in the browser can never read a token.

```text
Browser ──/api/auth/*──▶ Next.js route handlers ──Bearer / JSON──▶ NestJS ──▶ MongoDB
         (HttpOnly cookies)        (BFF)
```

## Requirements

- Node.js 20.9 or newer
- MongoDB running locally (default `mongodb://localhost:27017`)

## Setup

### 1. Backend (`auth-api`)

```bash
cd auth-api
npm install
cp .env.example .env   # then set JWT_SECRET to a long random string
npm run start:dev
```

All variables are validated at startup (`src/core/config/env.validation.ts`). The API refuses to start if one is missing or invalid, and the code has no hard-coded fallbacks.

| Variable | Example | Meaning |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production` or `test`. Optional, defaults to `development`. Swagger is off in production |
| `PORT` | `4000` | API port |
| `MONGODB_URI` | `mongodb://localhost:27017/auth-api` | Database connection string |
| `JWT_SECRET` | – | Secret that signs access tokens. At least 32 characters |
| `JWT_EXPIRES_IN` | `900` | Access token lifetime, in seconds (15 minutes) |
| `JWT_REFRESH_EXPIRES_IN` | `2592000` | Refresh token lifetime, in seconds (30 days) |
| `BCRYPT_SALT_ROUNDS` | `10` | bcrypt cost factor, 10 to 15 |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`.

Swagger docs: http://localhost:4000/docs (disabled when `NODE_ENV=production`).

### 2. Frontend (`auth_app`)

```bash
cd auth_app
npm install
cp .env.example .env
npm run dev
```

Both are validated with zod in `src/core/config/env.ts` (server-only) the first time a route handler runs.

| Variable | Example | Meaning |
|---|---|---|
| `API_URL` | `http://localhost:4000` | NestJS URL. Server-only, so it is not prefixed with `NEXT_PUBLIC_` |
| `REFRESH_TOKEN_MAX_AGE` | `2592000` | Refresh cookie lifetime. Must equal the backend's `JWT_REFRESH_EXPIRES_IN` |

Open http://localhost:3000.

### Production build

```bash
cd auth_app && npm run lint && npm run build && npm start
cd auth-api && npm run build && npm run start:prod
```

In production the cookies are `Secure`, so the app must be served over HTTPS (`localhost` is the only exception).

## API

### NestJS (`auth-api`)

| Method | Path | Auth | Body |
|---|---|---|---|
| POST | `/auth/signup` | Public | `{ name, email, password }` |
| POST | `/auth/signin` | Public | `{ email, password }` |
| POST | `/auth/refresh` | Refresh token | `{ refreshToken }` |
| POST | `/auth/logout` | Refresh token | `{ refreshToken }` |
| GET | `/auth/me` | `Authorization: Bearer <accessToken>` | – |

Every response has the shape `{ code, message: { english, arabic }, data }`. Errors have the shape `{ code, message, field?, errors? }`.

### Next.js BFF (`auth_app/src/app/api/auth`)

| Method | Path | What it does |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/signin` | Forwards the request to NestJS, sets both cookies, returns only `{ user }` |
| POST | `/api/auth/refresh` | Sends the refresh cookie to NestJS and rotates both cookies. Clears them on a 401 |
| POST | `/api/auth/logout` | Revokes the session in NestJS and clears both cookies |
| GET | `/api/auth/me` | Sends the access cookie to NestJS as a `Bearer` token |

## How the session works

- **Cookies:**
  - `access_token`: `HttpOnly`, `SameSite=Lax`, `Path=/api`. Its lifetime is read from the JWT `exp` claim.
  - `refresh_token`: `HttpOnly`, `SameSite=Lax`, `Path=/api/auth`. Its lifetime comes from `REFRESH_TOKEN_MAX_AGE`.
  - Both are `Secure` in production.
- **CSRF:** every state-changing BFF route requires a same-origin `Origin` header and an `X-Requested-With: XMLHttpRequest` header, in addition to `SameSite=Lax`.
- **Refresh:** when a request gets a 401, the axios interceptor calls `/api/auth/refresh` and retries the original request once. Concurrent 401s share a single refresh call. Auth endpoints are never refreshed. If the refresh returns 401, the cookies are cleared, the Redux state is reset, and the user is sent to `/signin`.
- **Rotation and reuse detection (backend):** each refresh revokes the old token. If someone presents a token that was already revoked, every session of that user is revoked. Only SHA-256 hashes of refresh tokens are stored, and MongoDB deletes expired sessions automatically with a TTL index.
- **Restoring the session:** on every page load, `StoreProvider` calls `/api/auth/me`. `AuthGuard` and `GuestGuard` wait for that check before redirecting. The guards only control navigation; the backend authorizes every request.

## Verified

These were checked against a running backend and frontend, with a 5-second access token so that expiry happened during the test:

- Sign up, sign in, wrong password (401), duplicate email (409, shown under the email field)
- Client-side validation (Zod) and backend validation (400)
- `/` redirects guests to `/signin`, and `/signin` redirects signed-in users to `/`
- The session survives a page reload
- An expired access token is refreshed and the request retried once. Two concurrent 401s cause one refresh call
- A failed refresh (tampered token) clears the cookies and redirects to `/signin`, with no refresh loop
- Reusing an old refresh token revokes every session
- Logout revokes the session in the backend and clears both cookies
- CSRF: a foreign `Origin`, a missing `Origin`, or a missing `X-Requested-With` gets 403
- No tokens in `document.cookie`, `localStorage`, `sessionStorage`, Redux, or any response body. No server-only strings in the client bundle
- Backend down: the BFF returns a generic 503 and logs no tokens
- `npm run lint`, `tsc --noEmit` and `npm run build` pass

See [AI.md](AI.md) for the AI-assisted implementation notes and known limitations.
