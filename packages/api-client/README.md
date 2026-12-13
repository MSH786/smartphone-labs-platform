# @spl/api-client

`createApiClient`: typed HTTP client. 10 s timeout (AbortController); retries GET only, on network error, timeout or 5xx, after 300 ms then 600 ms; never retries POST/PUT/PATCH. Returns a Result type and validates responses with zod.

## Run

Built by `tsc`; watched by `npm run dev:*`.

## Test

`npm run test -w @spl/api-client`

## Used by

All four apps. Depends on `@spl/contracts`.
