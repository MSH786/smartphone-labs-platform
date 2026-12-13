# Runbook: running the demo locally

## One-time setup

```bash
# Node 22 (Homebrew keg). Run this in EVERY new terminal:
export PATH=/opt/homebrew/opt/node@22/bin:$PATH
node -v   # v22.x

cd ~/Desktop/Assessment
npm install
```

For Android: Android Studio with an emulator (this machine has `Pixel_8`).
For iOS: Xcode with the iOS Simulator.

## How to run

Start the API first, then any apps you want, each in its own terminal (run the
`export PATH=...` line first in each).

| Terminal | Command                       | Port / URL                                            |
| -------- | ----------------------------- | ----------------------------------------------------- |
| T1       | `npm run dev:api`             | API: http://localhost:3000 (`/health`)                |
| T2       | `npm run dev:customer-portal` | http://localhost:3001                                 |
| T3       | `npm run dev:admin-portal`    | http://localhost:3002                                 |
| T4       | `npm run dev:customer-app`    | Metro on port 8081 → press `a` (Android) or `i` (iOS) |
| T5       | `npm run dev:partner-app`     | Metro on port 8082 → press `a` (Android) or `i` (iOS) |

### Opening the mobile apps

- **Android emulator:** start it first (Android Studio → Device Manager → ▶, or
  `~/Library/Android/sdk/emulator/emulator -avd Pixel_8 &`), then press `a` in the
  Metro terminal. Expo Go is installed automatically on first run. The app reaches the
  API through your LAN IP (auto-detected), or `10.0.2.2:3000`.
- **iOS Simulator:** press `i` in the Metro terminal (opens the Simulator and Expo Go).
  The app reaches the API on `localhost:3000`.
- **Real phone:** install Expo Go, join the same Wi-Fi, and scan the QR code in the
  Metro terminal.
- **Both apps at once:** Expo Go shows one app at a time. Switch apps by pressing `a`/`i`
  in the other Metro terminal, or from Expo Go's home screen (recently opened).

## Demo logins (no passwords: pick a user on the login screen)

| Name            | Role     | Works in                      |
| --------------- | -------- | ----------------------------- |
| Aisha Khan      | customer | customer-app, customer-portal |
| Bilal Ahmed     | customer | customer-app, customer-portal |
| Sana Malik      | customer | customer-app, customer-portal |
| Omar Fix-It     | partner  | partner-app (has 5 bookings)  |
| Hamza Electric  | partner  | partner-app                   |
| Usman Home Care | partner  | partner-app                   |
| Sam Admin       | admin    | admin-portal                  |

A user in the wrong app is refused (for example, a partner in the customer app gets 403).
That is the per-app permissions demo.

## Reset demo data

Data lives in memory. Restart the API (Ctrl+C in T1, then `npm run dev:api`) to get
back the 15 seeded bookings and 8 services. Then reload the apps (`r` in Metro, refresh
in the browser) and sign in again.

## Common problems

| Problem                                               | Fix                                                                                                                                                        |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EADDRINUSE` / port already in use                    | `lsof -i :3000` (or 3001/3002/8081/8082), then `kill <PID>` for the old process.                                                                           |
| `dyld: Library not loaded … libsimdjson` / wrong Node | You forgot `export PATH=/opt/homebrew/opt/node@22/bin:$PATH` in that terminal.                                                                             |
| App shows "Could not reach the server"                | Is T1 running? `curl localhost:3000/health`. On a phone, use the same Wi-Fi, or set `EXPO_PUBLIC_API_URL=http://<LAN-IP>:3000` (`ipconfig getifaddr en0`). |
| Stale bundle / weird Metro errors                     | Stop Metro, then `cd apps/customer-app && npx expo start --port 8081 --clear` (8082 for partner-app).                                                      |
| Simulator/emulator does not open on `i`/`a`           | Open it manually first (Android Studio Device Manager, or `open -a Simulator`), then press the key again. On Android check `adb devices`.                  |
| Contract change not picked up                         | `npm run dev:*` runs the contracts watcher. Otherwise run `npx turbo run build --filter=@spl/contracts`.                                                   |
