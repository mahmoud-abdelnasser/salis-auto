# SALIS AUTO mobile — Track My Repair

Expo SDK 58 (React Native 0.88, React 19.3) + TypeScript (strict). Reuses
`packages/shared` for domain types/schemas, money + date formatting,
translation copy, stage constants, and the mock API's framework-free core.

New Architecture is on unconditionally — React Native removed the ability to
opt out of it starting in 0.82, so there is no `newArchEnabled` flag in
`app.json` to set.

## Running it

```bash
pnpm dev:mobile   # expo start — scan the QR code with Expo Go, or press i/a
                  # for a simulator
```

There is no login: the app opens a hard-coded demo card (`jc_1042`,
`AWAITING_APPROVAL`, so the quote/approve/reject flow is visible immediately)
and a small "Demo menu" button (top-right) opens a sheet to switch between
every seeded card/stage, for the recording.

## Why a direct client instead of `msw/native`

The PRD allows falling back from `msw/native` to a small fetch-free wrapper
if it causes trouble in Expo Go. Rather than discover that trouble live, this
build goes straight to the documented fallback: `createDirectApiClient`
(`packages/shared/src/mock/directClient.ts`) calls the same framework-free
`handlers-core.ts` functions **in-process**, with an artificial delay and the
same ~10% random failure rate as the web app's MSW adapters, and still
validates every response with the same Zod schemas. The mobile app therefore
gets identical behaviour to the web app's mock API, just without going
through an actual `fetch`/network layer. This is simpler and more reliable
across Expo Go versions, at the cost of not being a byte-for-byte rehearsal
of hitting a real HTTP endpoint from React Native (assumption, documented
here per the PRD).

## RTL on React Native — the known pitfall

Changing direction (`I18nManager.forceRTL`) only takes effect after a reload.
`src/directionReload.ts` encapsulates this: on a language toggle it persists
the new language (AsyncStorage, via `mobileStore`), sets
`I18nManager.allowRTL(true)` / `forceRTL(isArabic)`, and reloads
(`reloadAppAsync()` from `expo` in dev/Expo Go, `Updates.reloadAsync()` in a
build). On next launch, `App.tsx` reads the persisted language and calls the
same function, which is a no-op once `I18nManager.isRTL` already matches —
so the correct direction is restored automatically after the forced reload.
This is a real platform limitation, not hidden from the user: the recording
shows the reload happening after the language toggle.

**Why `reloadAppAsync()` and not `DevSettings.reload()`:** since our default
language is Arabic (RTL) while `I18nManager.isRTL` starts `false` on a fresh
install, this reload fires automatically on the very first cold launch too.
`DevSettings.reload()` triggers a confirmed Expo Go SDK 58 iOS bug
([expo/expo#52146](https://github.com/expo/expo/issues/52146)) where the
reload reuses the previous native `AppContext` and crashes with
`Cannot find native module 'ExpoAsset'` — exactly the crash this app hit
during testing. The fix landed upstream in Expo Go itself
([expo/expo#52012](https://github.com/expo/expo/pull/52012)) as: use
`reloadAppAsync()` instead, which this app now does.

**Why there's also a one-attempt guard:** in Expo Go, even `reloadAppAsync()`
re-runs the JS bundle inside the same native process rather than truly
restarting it, so `I18nManager.isRTL` can still read the pre-reload value
immediately after reloading once for a given language — without a guard,
the check above would never pass and the app would reload in an infinite
loop (also hit during testing). `directionReload.ts` records, in
AsyncStorage, the last language it already attempted a reload for, and
skips if asked again for the same one. This means Expo Go gets exactly one
reload attempt per language change; if the layout still looks wrong
afterwards, fully closing and reopening Expo Go (a true native relaunch)
is the only way to see it corrected from there. This is a real Expo Go
limitation, not a bug in the guard — a standalone/dev-client build does not
have this problem, since `Updates.reloadAsync()` performs a genuine native
reload.

## Logical layout, not physical

Styles use `paddingStart`/`paddingEnd`/`writingDirection`, never
`marginLeft`/`marginRight`. `flexDirection: "row"` is left as-is rather than
hard-coded per direction — RN flips `row` automatically once
`I18nManager.isRTL` is set, which is exactly why the reload above is needed
for it to take effect. Plates, phone numbers and English car names go through
a small `<Bdi>` component (`writingDirection: "ltr"`), the RN equivalent of
the web app's `<bdi>`/`dir="auto"` wrapper, so they stay readable inside
Arabic text (same approach as web, see PRD section 8).

## Verification note

This container has no iOS/Android simulator or physical device attached, so
this app was verified with `tsc --noEmit` (clean) and by code review against
the web app's already-verified behaviour (same shared domain/money/search
logic, same mock API core), but **not** by actually running it in Expo Go or
a simulator. If you can run it locally, `pnpm dev:mobile` and scanning the QR
code with Expo Go is the fastest path.

## Call prep

**Push notifications on stage change.** The backend would publish a
"stage changed" event when a job card advances (same place the mock API's
`advanceJobCard` mutates state today); a worker sends the push via Expo
Push / FCM and APNs to device tokens registered per customer, saved at
first launch with the user's consent. The payload carries `jobCardId` and
the new stage so tapping the notification deep-links straight into the
tracker (already showing that card). When notifications are off or denied,
the app falls back to the pull-to-refresh/polling already implemented here
(or a WebSocket, if that round-trip time matters). Notification text is
localized server-side from the customer's saved language preference.

**Sharing code between web and mobile in one repo.** A pnpm workspace with
`packages/shared` holding the Zod schemas/types, money and date formatting,
`normalizeSearchText`, the translation JSON, the API client + TanStack Query
options, and the mock API's framework-free core — only the UI layer (Tailwind
React vs. React Native `StyleSheet` components) differs between `apps/web`
and `apps/mobile`. The one hard rule making this real: `packages/shared`
never imports `react-dom` or `react-native`. The practical cost on the
mobile side is Metro config: `watchFolders` + `nodeModulesPaths` so Metro
can see the workspace root, plus `unstable_enablePackageExports` so it can
resolve `packages/shared`'s `exports` map (see `apps/mobile/metro.config.js`).

**React Native vs. PWA first, and why.** For this customer-facing tracker, a
PWA/web link first would be the fastest to ship and needs no install —
customers click a link sent over WhatsApp or SMS, which is how Saudi
workshops actually reach customers day to day. It's a fine fit for pure
status tracking and a yes/no quote approval, which is all this screen does.
React Native/a native app earns its cost once you need reliable push
notifications (especially on iOS, where web push is still limited), camera/
photo capture of the car's condition, offline use, or an app-store presence
for brand trust. For the service-advisor and technician-facing tools (the
web job-card board), web-first is the clear choice regardless — it's a
desk/tablet tool, not something a customer discovers via a shared link.
