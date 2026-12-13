# @spl/customer-app

Customer mobile app: browse services, book, view own bookings. Expo SDK 58, React Native 0.88, Expo Router (`src/app`).

## Run

Start the API first (`npm run dev:api`), then:

```bash
npm run dev:customer-app     # from repo root
```

Press `i` (iOS simulator), `a` (Android emulator), `w` (web), or scan the QR code with Expo Go.

## Reaching the API

Resolution order:

1. `EXPO_PUBLIC_API_URL` if set.
2. The Expo dev-server LAN IP (`Constants.expoConfig.hostUri`) with port 3000.
3. `10.0.2.2:3000` on the Android emulator.
4. `localhost:3000`.

- **Physical phone:** same Wi-Fi as your computer. The LAN IP is auto-detected; otherwise set `EXPO_PUBLIC_API_URL=http://<your-LAN-IP>:3000` (macOS: `ipconfig getifaddr en0`).
- **iOS simulator:** `localhost` works.
- **Android emulator:** `10.0.2.2` is the host machine.

## Test

```bash
npm run test -w @spl/customer-app      # jest-expo + React Native Testing Library 14
npx expo export              # bundle check (run inside apps/customer-app)
```

Tests live in `__tests__/*-test.tsx`; use `await fireEvent...`. Add Expo dependencies with `npx expo install`.

## Uses

`@spl/contracts`, `@spl/api-client`, `@spl/ui-tokens`.
