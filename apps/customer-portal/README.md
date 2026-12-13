# @spl/customer-portal

Customer web portal: browse services and book (login as a customer). Next.js 16 App Router on port 3001.

## Run

Start the API first (`npm run dev:api`), then:

```bash
npm run dev:customer-portal     # from repo root, http://localhost:3001
```

Set `NEXT_PUBLIC_API_URL` (default `http://localhost:3000`) to point at another API.

## Test

```bash
npm run test -w @spl/customer-portal     # Vitest + Testing Library
npm run build -w @spl/customer-portal    # next build
```

## Uses

`@spl/contracts`, `@spl/api-client`, `@spl/ui-tokens`.
