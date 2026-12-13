# @spl/admin-portal

Admin web portal: all bookings and management (login as admin; needs admin-portal scope). Next.js 16 App Router on port 3002.

## Run

Start the API first (`npm run dev:api`), then:

```bash
npm run dev:admin-portal     # from repo root, http://localhost:3002
```

Set `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`) to point at another API.

## Test

```bash
npm run test -w @spl/admin-portal     # Vitest + Testing Library
npm run build -w @spl/admin-portal    # next build
```

## Uses

`@spl/contracts`, `@spl/api-client`, `@spl/ui-tokens`.
