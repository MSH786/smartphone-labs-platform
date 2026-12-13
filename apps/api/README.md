# @spl/api

NestJS 12 API (ESM-only) on port 3000. Modules: auth, users, services, bookings, admin, health. Demo HMAC token auth, per-app scopes, in-memory repositories behind abstract classes (PostgreSQL later). No Swagger by design: zod contracts are the single source.

## Run

```bash
npm run dev:api      # from repo root; also watches shared packages
```

Env: copy `.env.example`. `SPL_TOKEN_SECRET` has a dev-only default (warned in logs). Listens on `0.0.0.0`; CORS is open for the demo.

Endpoints include `GET /auth/demo-users`, `POST /auth/demo-login {userId, app}`. Invalid input returns 400 `{statusCode, message, issues}`; invalid booking status transitions return 409.

## Test

```bash
npm run test -w @spl/api    # Vitest + supertest, 15 e2e tests
```

## Uses

`@spl/contracts`, `@spl/config`.
