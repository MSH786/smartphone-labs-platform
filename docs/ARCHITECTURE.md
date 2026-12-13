# Architecture

## Shared platform

One repo (npm workspaces + Turborepo) holds four apps and one API. They share three packages so a change is made once:

- `@spl/contracts`: zod schemas and types for every request, response and domain object.
- `@spl/api-client`: typed HTTP client built on the contracts (timeouts, GET-only retries, response validation, Result type).
- `@spl/ui-tokens`: colours, spacing, typography for mobile and web.

## API: modular monolith

A single NestJS deployable with modules `auth`, `users`, `services`, `bookings`, `admin`, `health`. Modules talk through services, and persistence sits behind abstract repositories (`UsersRepository`, `ServicesRepository`, `BookingsRepository`). Today they are in-memory; a PostgreSQL implementation replaces them without touching controllers. Modules can be split into services later if scale demands it.

## Identity and per-app permissions

One identity (a user with a role: customer, partner, admin) is shared by all apps. Each login issues a token scoped to the app it was issued for (`scopes = [app]`). A global `AuthGuard` plus `@Access({roles, apps})` enforces:

| App                           | Role     | Sees                                                                |
| ----------------------------- | -------- | ------------------------------------------------------------------- |
| customer-app, customer-portal | customer | only their own bookings                                             |
| partner-app                   | partner  | only assigned bookings                                              |
| admin-portal                  | admin    | everything (admin endpoints need role admin AND admin-portal scope) |

The demo token is HMAC-signed with `node:crypto`. It is not production auth.

## Staged infrastructure

**Launch (minimal):** one small VM or container running the API, managed PostgreSQL replacing the in-memory repositories, portals on a static/Node host, mobile via Expo builds. Logs to stdout. Roughly one environment plus staging.

**Later (AWS target):** scale and harden as the team and traffic grow.

```mermaid
flowchart TB
  subgraph Clients
    M[Mobile apps<br/>EAS build + updates]
    W[Portals<br/>Next.js]
  end
  CF[CloudFront]
  S3[S3 / Amplify<br/>or Vercel]
  COG[Cognito<br/>identity + app scopes]
  ALB[ALB / App Runner]
  API[NestJS API<br/>ECS Fargate]
  RDS[(RDS PostgreSQL)]
  CW[CloudWatch<br/>logs, metrics, alarms]
  W --> CF --> S3
  M --> ALB
  W --> ALB
  ALB --> API
  M -. sign-in .-> COG
  W -. sign-in .-> COG
  API -. verify JWT .-> COG
  API --> RDS
  API --> CW
```

| Concern   | Choice                                                       |
| --------- | ------------------------------------------------------------ |
| API       | ECS Fargate (or App Runner for less ops)                     |
| Database  | RDS PostgreSQL, migrations in the API repo                   |
| Identity  | Cognito (user pool groups for roles, app clients for scopes) |
| Portals   | Vercel, or CloudFront + S3/Amplify                           |
| Mobile    | EAS Build and EAS Update                                     |
| Telemetry | CloudWatch logs, metrics and alarms                          |
| Secrets   | AWS Secrets Manager / SSM, never in the repo                 |

CI/CD is intentionally absent now; it is added when the team grows (see [DECISIONS](DECISIONS.md)).
