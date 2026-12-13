# CLAUDE.md

Demo monorepo for SmartPhone Labs: 2 Expo apps, 2 Next.js portals, 1 NestJS API, shared packages. Not production.

## Repo map

- `apps/api` NestJS 12 API (auth, users, services, bookings, admin, health), port 3000.
- `apps/customer-app`, `apps/partner-app` Expo SDK 58 / React Native 0.88 / Expo Router (`src/app`).
- `apps/customer-portal` (3001), `apps/admin-portal` (3002) Next.js 16 App Router.
- `packages/contracts` zod schemas and types (single source of truth).
- `packages/api-client` `createApiClient`, typed, Result-based, validates responses with zod.
- `packages/ui-tokens` shared design tokens. `packages/config` tsconfig bases, ESLint flat config, Prettier.
- `docs/` architecture, decisions, demo script.

## Commands

Use Node 22 (`nvm use`). On this machine: `export PATH=/opt/homebrew/opt/node@22/bin:$PATH`.

- `npm install`
- `npm run check` format check + lint + typecheck + test. Run before finishing.
- `npm run build`, `npm run format`
- `npm run dev:api | dev:customer-app | dev:partner-app | dev:customer-portal | dev:admin-portal`
- Single workspace: `npm run test -w @spl/api`

## Conventions

- **Contracts first.** Change `packages/contracts`, then `apps/api`, then `packages/api-client`, then apps. Run `npm run typecheck` to find what broke.
- **Never edit generated output**: `dist/`, `.next/`, `.expo/`, `.turbo/`.
- **Every change needs tests.** Vitest for packages, API and portals; jest-expo + React Native Testing Library for mobile (use `await fireEvent...`).
- **Never retry non-idempotent requests.** `api-client` retries GET only (network/timeout/5xx, 300 ms then 600 ms). Never add retries for POST/PUT/PATCH.
- **No secrets in the repo.** Only `.env.example` files. `SPL_TOKEN_SECRET` has a dev-only default.
- **ESM.** Use `.js` extensions in relative imports inside `packages/*` and `apps/api`.
- **Expo deps:** add with `npx expo install <pkg>`, never plain `npm install`.
- **React is pinned to 19.3.0** via root `overrides`. Do not bump per workspace.
- **Validation:** API uses `ZodValidationPipe` (400 with `{statusCode, message, issues}`); invalid status transitions return 409 (`BOOKING_STATUS_TRANSITIONS`).
- **Access control:** `@Access({roles, apps})` on endpoints; admin needs role admin and the admin-portal scope.
- Repositories are abstract classes (`UsersRepository`, `ServicesRepository`, `BookingsRepository`); keep controllers/services unaware of storage.
- No CI/CD by design (see `docs/DECISIONS.md`); the gate is local `npm run check` plus PR review.

## Demo users

`u-customer-1` Aisha Khan, `u-customer-2` Ben Carter, `u-partner-1` Omar Fix-It, `u-partner-2` Lina Tech, `u-admin-1` Sam Admin.

## Definition of done

- [ ] Contract changed first (if the data shape changed) and all consumers updated
- [ ] Tests added or updated, and they fail without the change
- [ ] `npm run check` passes
- [ ] No edits to generated output, no secrets, no new `any`
- [ ] Docs/README updated if behaviour or commands changed
- [ ] Mobile changes work in Expo (`npx expo export` for the touched app)
- [ ] PR uses the template and names the apps affected

## Subagents (`.claude/agents`)

`contract-impact` (after contract edits), `code-reviewer` (before PR), `test-writer` (missing tests), `release-notes` (summaries).
