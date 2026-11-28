# SALIS AUTO

Bilingual (Arabic-first) job-card board for car-repair workshops, with a mobile
"Track My Repair" screen for car owners. Built from `PRD.md` at the repo root.

## Setup

Requires **Node >=22.12.0** (MSW 3's own minimum — its request interception
patches Node's `fetch`/`http` internals in ways that are not guaranteed
compatible with other major Node versions; two majors either side of 22 is
where it's actually been tested here).

```bash
pnpm install
pnpm dev          # web app + in-memory mock API, http://localhost:5173
pnpm dev:mobile   # Expo app
pnpm test         # shared + web unit/component tests
pnpm typecheck
pnpm lint
```

No backend, database, or environment variables are needed — the mock API
(MSW) runs entirely in the browser/Node/React Native process.

## Project structure

```
packages/shared/   # domain types & Zod schemas, money, i18n copy + formatters,
                    # mock API (seed data, framework-free core, MSW adapters),
                    # API client + TanStack Query options — shared by web & mobile
apps/web/           # Vite + React 18 + Tailwind job-card board
apps/mobile/        # Expo + React Native "Track My Repair" screen
docs/screenshots/   # Arabic/English, desktop/tablet screenshots
```

`packages/shared` never imports from `apps/*`, `react-dom` or `react-native` —
this is what makes the sharing real.

## Decisions

- **TanStack Query + a stage-filter `select`**: the job-card list is cached
  under one query key based on the **search text only** (not the stage). The
  stage filter is applied client-side via `select`, so the filtered list and
  the stage counts are always derived from the exact same snapshot and can
  never disagree with each other, even while a background refetch is
  in flight. The API's `stage` query param still exists and is available for
  the mobile app or future server-side filtering.
- **Optimistic advance with rollback**: `useAdvanceMutation` snapshots every
  active `job-cards/list` query in `onMutate`, applies the stage change (and a
  temporary history entry) locally, restores the snapshot in `onError`, and
  invalidates in `onSettled` so the server result always wins.
- **RTL via logical CSS only**: direction is driven by `document.documentElement.dir`
  (set from one Zustand store), and every component uses Tailwind's logical
  utilities (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`/`text-end`).
  `rtl:` variants are used only for genuine mirroring cases: the drawer's
  slide-in animation direction (see `tailwind.config.js`) and stage-chip arrow
  key direction. An ESLint `no-restricted-syntax` rule
  (`apps/web/.eslintrc.cjs`) fails the build on `ml-`/`mr-`/`pl-`/`pr-`/
  `left-`/`right-`/`text-left`/`text-right` literals in `apps/web/src`.
- **Money as integer halalas everywhere**: `lineTotal`/`subtotal`/`vat`/`total`
  operate only on integers; VAT is `Math.floor((subtotal * 15 + 50) / 100)`
  (rounded half up, no floats). `formatMoney` and `formatDate` avoid relying on
  `Intl` numbering-system/currency support (gaps exist in Hermes on React
  Native) — digits are generated as Western digits first (forcing `-nu-latn`
  in the `Intl.DateTimeFormat` locale for dates) and then swapped to
  Arabic-Indic by a small table-driven `localizeDigits` helper when requested.
- **Zustand for UI state only**: language, digit-style, selected card id,
  stage filter and search text. Server data always lives in TanStack Query's
  cache, never copied into Zustand.

## Assumptions

- Quote decisions only track a `REJECTED` outcome on the job card
  (`quoteDecision: "REJECTED"`); approving simply advances the stage to
  `IN_REPAIR` with no separate "approved" flag, since nothing else in the
  brief reads an approved state.
- `jc_1042`'s two service lines (`Suspension repair` labour @ 20,000 halalas +
  `Shock absorber set` part @ 25,000 halalas) were chosen so the subtotal
  lands exactly on the brief's 45,000 / 6,750 / 51,750 halalas sample.
- Each of the 14 customer names in the brief is used for exactly one seed job
  card (one customer per card), which conveniently matches "at least 14 cards,
  2–3 per stage, six stages".
- History timestamps are generated one calendar day apart per stage reached,
  with a `+03:00` offset; the exact spacing isn't specified in the brief
  beyond "increasing timestamps".
- Web and mobile each run their own independent in-memory mock API/store (per
  the brief); there is no shared backend, so actions in one app are not
  visible in the other.
- Default digit style is Western (`latn`) in both languages, matching the
  brief's sample output; Arabic-Indic is opt-in via the digits toggle.
- The stage-filter chips/list use a table layout at both 1440px and 768px
  (not a collapsed card row) — the same columns fit at 768px without
  horizontal scroll once the detail panel becomes a drawer instead of a
  fixed-width side column.
- The side-panel/drawer switch happens at Tailwind's `xl` (1280px) breakpoint,
  not `md` (768px): the PRD's own two reference widths are 768 (drawer) and
  1440 (side panel), and `md:` starts at exactly 768px, which would have put
  the 768px tablet case on the side-panel side of the breakpoint instead of
  the drawer side the PRD describes for it.
- MSW is pinned to its major version 3 (not 2, as originally scaffolded):
  v2's request interception failed outright under Node 26 in testing (all
  web tests hung waiting for data that never arrived), while v3 — which
  explicitly requires Node ≥22.12.0 — works correctly there. If you hit
  MSW-related test failures, check `node -v` first.
- The mobile app calls the mock API core directly in-process
  (`createDirectApiClient`) rather than through `msw/native`, per the PRD's
  own suggested fallback — see `apps/mobile/README.md` for why.

## AI tools used

- **Claude Code** (Claude Sonnet 5) wrote the full implementation — domain
  schemas, money/date/search helpers, the mock API core and MSW adapters, the
  web app's components/hooks, and the test suite — directly from `PRD.md`,
  working milestone by milestone per the PRD's own instructions. Output was
  reviewed, typechecked, linted, and smoke-tested (including a scripted
  Playwright pass against the running dev server) after each milestone.

## What I would do with more time

See the PRD's "More-time ideas" (Storybook, Playwright E2E, virtualized list,
URL-synced filters, real i18n pluralization, ZATCA-compliant per-line VAT
rounding, a server-driven counts endpoint, offline cache on mobile).

## Recording notes

A short web recording should show, in order: default Arabic/RTL view, the
language toggle (instant, no reload), a search (`العتيبي` or `4521`),
selecting a stage chip (counts updating), opening the detail panel and the
tablet drawer (768px), and an advance — once succeeding, and once forced to
fail (retry until the ~10% random failure triggers, or temporarily lower
`failureRate` in `packages/shared/src/mock/handlers-core.ts` for the take)
to show the rollback + retry. A mobile recording (simulator or Expo Go)
should show the tracker for the demo card, the quote approve/reject flow,
pull-to-refresh, the dev card switcher, and the language toggle's reload
(see `apps/mobile/README.md`).

## Call prep

See `apps/mobile/README.md` for the prepared talking points on push
notifications, sharing code between web and mobile, and React Native vs. PWA
for the customer-facing app (PRD section 10).
