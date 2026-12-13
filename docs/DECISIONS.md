# Decisions

## 1. npm workspaces + Turborepo

- **Decision:** One monorepo with npm workspaces; Turborepo runs tasks and caches.
- **Why:** Shared contracts and client with atomic cross-app changes; minimal tooling.
- **Change when:** Build times grow beyond what caching fixes, or teams need independent release cadences and permissions.

## 2. Zod contracts as the single source of truth

- **Decision:** `packages/contracts` defines schemas; types are inferred; API validates and the client validates responses.
- **Why:** One definition for runtime validation and static types, so drift is a compile error.
- **Change when:** External consumers need a generated spec in another language (then generate OpenAPI from zod).

## 3. Modular monolith over microservices

- **Decision:** One NestJS app with clear modules.
- **Why:** Small team, simple deploys, no distributed-system overhead.
- **Change when:** A module needs independent scaling or ownership; module boundaries make the split cheap.

## 4. In-memory repositories behind interfaces

- **Decision:** Abstract repository classes with in-memory implementations.
- **Why:** Runs anywhere with no setup; PostgreSQL can replace them without touching controllers or services.
- **Change when:** Immediately for any real data: add a PostgreSQL implementation.

## 5. Demo token auth (HMAC), not production

- **Decision:** `POST /auth/demo-login` issues an HS256 token signed via `node:crypto`; secret from `SPL_TOKEN_SECRET` with a dev-only default (warned in logs).
- **Why:** Lets reviewers try every role instantly.
- **Change when:** Before any real user: replace with Cognito or Auth0 (verify JWTs, keep the same guard and `@Access` rules).

## 6. Per-app token scopes

- **Decision:** Tokens carry `scopes = [app]`; endpoints declare allowed roles and apps.
- **Why:** A customer token from the portal cannot reach admin endpoints; least privilege per app.
- **Change when:** Finer permissions are needed (move to per-resource permissions or IdP groups).

## 7. Expo Router for mobile

- **Decision:** File-based routing in `src/app`.
- **Why:** The current Expo recommendation for new apps; deep links and web come for free.
- **Change when:** Expo's recommendation changes, or navigation needs exceed it.

## 8. Native ESM everywhere

- **Decision:** ESM across packages and API, with `.js` extensions in relative imports.
- **Why:** NestJS 12 is ESM-only; one module system avoids interop bugs.
- **Change when:** Not expected.

## 9. No CI/CD for now

- **Decision:** Owner's scope decision: no GitHub Actions, Dependabot or setup scripts. The gate is local `npm run check` plus PR review (CODEOWNERS).
- **Why:** Keeps the demo small; the check script is the same command CI would run.
- **Change when:** The team grows: add CI running `npm run check`, then dependency updates and deploys.

## 10. No OpenAPI/Swagger yet

- **Decision:** No `/docs` endpoint.
- **Why:** Zod is the single source; a second description of the API would drift.
- **Change when:** External integrators appear: generate OpenAPI from the zod contracts.
