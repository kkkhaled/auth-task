# auth_app

Next.js 16 frontend for `auth-api`. The route handlers in `src/app/api/auth` act as a Backend for Frontend, and the tokens live only in HttpOnly cookies.

```bash
npm install
cp .env.example .env    # API_URL=http://localhost:4000
npm run dev             # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run lint` | ESLint |
| `npm run build` | Production build (includes the TypeScript check) |
| `npm start` | Serve the production build |

## Structure

```text
src/
├── app/
│   ├── (auth)/           signin, signup + GuestGuard layout
│   ├── (protected)/      "/" + AuthGuard layout
│   └── api/auth/         BFF route handlers: signin, signup, refresh, logout, me
├── core/
│   ├── api/              axios (browser), interceptor (refresh + retry), server-api (BFF → NestJS)
│   ├── store/            makeStore() + typed hooks
│   ├── providers/        StoreProvider (also restores the session)
│   ├── guards/           AuthGuard, GuestGuard
│   ├── utils/            cookies, csrf (server-only)
│   └── types/            API response types
├── modules/auth/         components, services, store (slice + thunks), schemas (zod), types
└── components/ui/        Button, Input, Spinner, FormError
```

For setup of the whole project, the security design and the verification results, see the [project README](../README.md) and [AI.md](../AI.md).
