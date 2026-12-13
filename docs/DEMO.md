# Live change: add `notes` to a booking

> **DRAFT.** Code blocks marked `DRAFT CODE` have not been verified yet. Exact edits will be finalized before the demo. Length: about 5-7 minutes.

## 0. Prep (before the call)

| Terminal | Command                                                                 |
| -------- | ----------------------------------------------------------------------- |
| T1       | `npm run dev:api`                                                       |
| T2       | `npm run dev:customer-app` (press `w` for web or `i` for iOS simulator) |
| T3       | `npm run dev:admin-portal` then open http://localhost:3002              |
| T4       | free, for commands                                                      |

```bash
git switch -c demo/booking-notes
```

## 1. Tour (1 min)

- `apps/` (4 apps + API) versus `packages/` (contracts, api-client, ui-tokens, config).
- `CLAUDE.md`: the rules Claude Code follows here.
- `.claude/agents/`: four subagents, including `contract-impact`.

## 2. Change the contract (1 min)

DRAFT CODE, `packages/contracts/src/domain.ts`, in `BookingSchema`:

```ts
notes: z.string().max(280),
```

DRAFT CODE, `packages/contracts/src/endpoints.ts`, in `CreateBookingRequestSchema`:

```ts
notes: z.string().trim().max(280, 'Notes must be 280 characters or fewer'),
```

Then:

```bash
npm run typecheck
```

Expected errors:

- `apps/api`: seed data in `src/bookings/bookings.repository.ts`, `create()` in `src/bookings/bookings.service.ts`
- `apps/customer-app`: `src/lib/bookingForm.ts`
- `apps/customer-portal`: booking form (`src/app/services/[id]/page.tsx`)
- `apps/partner-app`: test fixture

## 3. Ask the contract-impact agent

In Claude Code:

> Use the contract-impact agent: I added notes to Booking and CreateBookingRequest. Which files must change?

Show the ordered table: contracts, api, api-client, apps.

## 4. Fix (2 min)

DRAFT CODE, per app:

- **API:** pass `notes` through in `BookingsService.create`; add `notes: ''` (or sample notes) to the seed bookings.
- **customer-app:** add `notes` to `BookingFormValues`, its default and `toCreateBookingRequest` in `src/lib/bookingForm.ts`; add a `TextInput` labelled "Notes (optional)" in `src/app/services/[id].tsx`.
- **admin-portal:** add a Notes column in `src/components/BookingsTable.tsx`.
- **customer-portal:** add `notes` to the booking form payload (one-liner).
- **partner-app:** add `notes` to the test fixture (one-liner).

```bash
npm run typecheck
npm run check   # expect green
```

## 5. Show it working

- The API restarts on its own (contracts `tsc --watch` + `node --watch`).
- In customer-app, book a service and type a note.
- In admin-portal, refresh bookings: the note is visible.

## 6. Wrap up (1 min)

```bash
git diff --stat
```

- Open a PR; the template asks for apps affected and whether the contract changed.
- CODEOWNERS routes review per app (mobile, web, backend).
- A `@claude` review via the Claude GitHub app would be possible; it is not set up in this repo (no CI/CD by design).

## Fallback

If anything breaks live:

```bash
git apply docs/demo/booking-notes.patch   # to be created by the lead
```

To reset:

```bash
git stash          # or: git restore .
git switch main
```
