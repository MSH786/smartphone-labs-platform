# Live change: add `notes` to a booking

About 5-7 minutes. Rehearsed end to end; every snippet below is what was actually applied. A ready-made copy of the whole change is in `docs/demo/booking-notes.patch`.

## 0. Prep (before the call)

Run `export PATH=/opt/homebrew/opt/node@22/bin:$PATH` first in every terminal.

| Terminal | Command                                                                  |
| -------- | ------------------------------------------------------------------------ |
| T1       | `npm run dev:api` (API on :3000)                                         |
| T2       | `npm run dev:customer-app` (Metro on :8081, press `i` for iOS simulator) |
| T3       | `npm run dev:admin-portal`, then open http://localhost:3002              |
| T4       | free, for commands and the AI assistant                                  |

In T4:

```bash
git switch -c demo/booking-notes
```

Sign in to the customer app as `u-customer-1` and to the admin portal as `u-admin-1` before going live.

## 1. Tour (1 min)

- `apps/` (API, 2 Expo apps, 2 Next.js portals) versus `packages/` (contracts, api-client, ui-tokens, config).
- `CLAUDE.md`: the rules the AI assistant follows here.
- `.claude/agents/`: subagents, including `contract-impact`.

## 2. Change the contract (1 min)

`packages/contracts/src/domain.ts`, in `BookingSchema`, between `scheduledAt` and `createdAt`:

```ts
notes: z.string().max(280),
```

`packages/contracts/src/endpoints.ts`, in `CreateBookingRequestSchema`, after `scheduledAt`:

```ts
notes: z.string().trim().max(280, 'Notes must be 280 characters or fewer'),
```

Then:

```bash
npm run typecheck -- --continue
```

Turbo rebuilds contracts first (`^build`), so no manual step. Real errors seen (all 4 apps, the API and api-client fail):

- `apps/api/src/bookings/bookings.repository.ts`: 15 seed bookings missing `notes` (lines 25, 34, 42, 51, 60, 68, 77, 86, 94, 103, 112, 121, 130, 138, 147)
- `apps/api/src/bookings/bookings.service.ts(33,33)`: `create()` argument not assignable to `NewBooking`
- `apps/customer-app/src/lib/bookingForm.ts(40,9)`: `body: CreateBookingRequest` is missing `notes`
- `apps/customer-portal/src/lib/bookingForm.ts(40,9)`: same
- `apps/admin-portal/src/components/BookingsTable.tsx(82,7)`: `COLUMN_BY_FIELD` (a `Record<keyof Booking, Column | null>`) is missing `notes`
- `apps/partner-app/src/app/bookings/[id].tsx(23,7)`: `DETAIL_LINES` (a `Record<keyof Booking, ...>`) is missing `notes`
- Test fixtures: `packages/api-client/src/request.test.ts(69,44)`, `apps/admin-portal/src/components/BookingsPanel.test.tsx(26,75)`, `apps/partner-app/__tests__/booking-detail-test.tsx(16,58)`

Talking point: the forms build a `CreateBookingRequest`-typed object and the tables map every `keyof Booking`, so one contract edit lights up every app. `npm run check` also catches `packages/contracts/src/contracts.test.ts` at test time.

## 3. Ask the contract-impact agent

In the AI assistant:

> Use the contract-impact agent: I added notes to Booking and CreateBookingRequest. Which files must change?

Show the ordered table: contracts, api, api-client, apps.

## 4. Fix (2 min)

**API** `apps/api/src/bookings/bookings.service.ts`, in `create()`:

```ts
return this.bookings.create({
  serviceId: input.serviceId,
  customerId,
  status: 'requested',
  scheduledAt: input.scheduledAt,
  notes: input.notes,
});
```

`apps/api/src/bookings/bookings.repository.ts`: add `notes` before `createdAt` in every seed booking. Realistic examples used:

```ts
notes: 'Gate code 4521, please call on arrival', // b-1001
notes: 'Dog in the garden, please close the gate', // b-1003
notes: 'Second floor flat, no lift', // b-1005
notes: '', // all the others
```

`apps/api/test/api.e2e-spec.ts`: the "creates a booking with a valid body" test now sends `notes: 'Gate code 4521'` and expects it back in `res.body`; a new test posts 300 characters and expects 400 with `Notes must be 280 characters or fewer`.

**customer-app** `apps/customer-app/src/lib/bookingForm.ts` (the customer-portal copy of this file gets the same three edits):

```ts
// BookingFormValues
notes: string; // optional, max 280 chars
// defaultBookingForm
notes: '',
// toCreateBookingRequest, in the typed `body`
const body: CreateBookingRequest = {
  serviceId,
  scheduledAt: scheduled.toISOString(),
  notes: values.notes,
};
```

`apps/customer-app/src/app/services/[id].tsx`, above the `errors.form` block:

```tsx
<View style={{ gap: 6 }}>
  <Text style={styles.label}>Notes (optional)</Text>
  <TextInput
    style={styles.input}
    value={values.notes}
    onChangeText={set('notes')}
    accessibilityLabel="Notes (optional)"
    multiline
    maxLength={280}
    editable={!saving}
  />
  {errors.notes ? <Text style={styles.error}>{errors.notes}</Text> : null}
</View>
```

`apps/customer-app/src/app/bookings.tsx`, in `BookingCard`, before `<StatusBadge />`:

```tsx
{
  booking.notes ? <Text style={styles.body}>Notes: {booking.notes}</Text> : null;
}
```

**admin-portal** `apps/admin-portal/src/components/BookingsTable.tsx`, in `COLUMN_BY_FIELD`, before `createdAt`:

```tsx
notes: { key: 'notes', header: 'Notes', render: ({ booking }) => booking.notes || '—' },
```

**partner-app** `apps/partner-app/src/app/bookings/[id].tsx`, in `DETAIL_LINES`, before `createdAt`:

```tsx
notes: (b) => (b.notes ? `Notes: ${b.notes}` : null),
```

**customer-portal** `apps/customer-portal/src/components/BookingForm.tsx`, before the submit button:

```tsx
<div className="field">
  <label htmlFor="notes">Notes (optional)</label>
  <textarea
    id="notes"
    rows={3}
    maxLength={280}
    value={values.notes}
    onChange={(e) => setValues({ ...values, notes: e.target.value })}
  />
</div>
```

**Test fixtures** (add `notes: '',`): `apps/partner-app/__tests__/booking-detail-test.tsx`, `apps/admin-portal/src/components/BookingsPanel.test.tsx`, `packages/api-client/src/request.test.ts` (the `createBooking` call), `packages/contracts/src/contracts.test.ts` (the `valid` booking; also a new test for 281 characters).

Verify:

```bash
npx prettier --write .
npm run check   # format + lint + typecheck + test across all workspaces: green (27 tasks)
```

## 5. Show it working

- The API restarts by itself: `npm run dev:api` runs the contracts `tsc --watch` plus `node --watch`.
- The Expo app may need `r` in the Metro terminal to reload; the portal needs a browser refresh.
- In customer-app: pick "AC repair", type "Gate code 4521" in Notes, confirm. My bookings shows the note.
- In partner-app: the booking detail shows the notes line.
- In admin-portal: refresh Bookings. The Notes column shows "Gate code 4521" (seed rows show their notes or "—").
- Optional curl proof: log in via `POST /auth/demo-login` with `{"userId":"u-customer-1","app":"customer-app"}`, then `POST /bookings` with 300 characters of notes returns 400 `Validation failed: notes: Notes must be 280 characters or fewer`.

## 6. Wrap up (1 min)

```bash
git diff --stat
```

About 16 files; see `git diff --stat`.

- Open a PR; the template asks for apps affected and whether the contract changed.
- CODEOWNERS routes review per app (mobile, web, backend).
- A `@claude` review via the Claude GitHub app would be possible; it is not set up in this repo (no CI/CD by design).

## Fallback

If anything breaks live, apply the rehearsed change in one step (from a clean tree on the demo branch):

```bash
git apply docs/demo/booking-notes.patch
npm run check
```

To reset safely, discarding only the demo branch:

```bash
git restore --staged --worktree .   # drop uncommitted demo edits
git switch main
git branch -D demo/booking-notes
```

If the patch was applied or edits were made while untracked new files exist, check `git status` first; the patch only modifies tracked files.
