# SmartPhone Labs Platform (assessment demo)

An assessment demo for a CTO role at SmartPhone Labs, built with Claude Code. It shows how one monorepo can serve two mobile apps, two web portals and one API from shared contracts. **It is not production software**: auth is a demo, data is in memory.

## Architecture

```mermaid
flowchart LR
  subgraph Apps
    CA[customer-app<br/>Expo]
    PA[partner-app<br/>Expo]
    CP[customer-portal<br/>Next.js :3001]
    AP[admin-portal<br/>Next.js :3002]
  end
  AC[@spl/api-client]
  CT[@spl/contracts<br/>zod schemas]
  UI[@spl/ui-tokens]
  subgraph API[NestJS API :3000]
    M[auth / users / services / bookings / admin / health]
  end
  R[(In-memory repositories<br/>PostgreSQL later)]
  CA & PA & CP & AP --> AC --> CT
  CA & PA & CP & AP --> UI
  AC -- HTTP --> M
  M --> CT
  M --> R
```

## Quick start

Full step-by-step instructions are in [docs/RUNBOOK.md](docs/RUNBOOK.md).

```bash
nvm use            # Node 22 (.nvmrc)
npm install
npm run dev:api    # terminal 1, http://localhost:3000
```

Then, in a second terminal, any of:

```bash
npm run dev:customer-portal   # http://localhost:3001
npm run dev:admin-portal      # http://localhost:3002
npm run dev:customer-app      # Expo: press i (iOS) / a (Android) or scan the QR with Expo Go
npm run dev:partner-app
```

The `dev:*` scripts use Turborepo (`--filter=@spl/<app>...`), so shared packages are also rebuilt with `tsc --watch`.

## Scripts

| Script                                             | What it does                                       |
| -------------------------------------------------- | -------------------------------------------------- |
| `npm run check`                                    | Format check, then lint, typecheck and test (gate) |
| `npm run lint` / `typecheck` / `test` / `build`    | Individual Turborepo tasks                         |
| `npm run format`                                   | Prettier write                                     |
| `npm run dev:api`                                  | NestJS API on port 3000                            |
| `npm run dev:customer-app` / `dev:partner-app`     | Expo mobile apps                                   |
| `npm run dev:customer-portal` / `dev:admin-portal` | Next.js portals on 3001 / 3002                     |

## Demo logins

Log in through the app's demo picker (`POST /auth/demo-login {userId, app}`).

| User ID        | Name        | Role     | Use in                        |
| -------------- | ----------- | -------- | ----------------------------- |
| `u-customer-1` | Aisha Khan  | customer | customer-app, customer-portal |
| `u-customer-2` | Ben Carter  | customer | customer-app, customer-portal |
| `u-partner-1`  | Omar Fix-It | partner  | partner-app                   |
| `u-partner-2`  | Lina Tech   | partner  | partner-app                   |
| `u-admin-1`    | Sam Admin   | admin    | admin-portal                  |

## How the AI agents work

- [`CLAUDE.md`](CLAUDE.md) gives Claude Code the repo map, commands, conventions and definition of done.
- [`.claude/agents/`](.claude/agents) holds four subagents: `contract-impact`, `code-reviewer`, `test-writer`, `release-notes`.
- `.github/CODEOWNERS` and the PR template route human review per app.

## Verification status

| Check                       | Result                                                                          |
| --------------------------- | ------------------------------------------------------------------------------- |
| `npm run check`             | Passed: format, lint, typecheck, tests across 9 workspaces (27 Turborepo tasks) |
| API e2e (15 tests)          | Passed (Vitest + supertest)                                                     |
| `next build` (x2)           | Passed for customer-portal and admin-portal                                     |
| `expo export` (x2)          | Passed for iOS + Android bundles, both apps                                     |
| Real device / simulator run | Not verified (no device used). Portals and API smoke-tested over HTTP only      |

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Decisions](docs/DECISIONS.md)
- [Runbook: how to run everything](docs/RUNBOOK.md)
- [Live demo script](docs/DEMO.md)
