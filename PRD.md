# SALIS AUTO Frontend Task: PRD for Claude Code

Product requirements for a bilingual (Arabic-first) job-card board on web and a "Track My Repair" screen on mobile.

## 0. How to use this PRD with Claude Code

Put this file in the repo root as `PRD.md` and start Claude Code with: *"Read PRD.md fully. Work milestone by milestone (section 14). Before each milestone, state your plan in 5 lines. After each milestone run typecheck, lint and tests, then commit."*

**Working agreements for Claude Code**

- Strict TypeScript everywhere. No `any`, no non-null `!` shortcuts, no `@ts-ignore`.
- Keep code simple and readable. The author must be able to explain every line in an interview, so avoid clever abstractions and add a short comment only where the *why* is not obvious.
- Do not add features beyond this PRD. Clean structure and correct RTL matter more than feature count.
- Never use physical CSS direction (`left/right`, `ml/mr`, `pl/pr`, `text-left`) in components. Use logical equivalents (see section 8).
- Money is always an integer number of halalas. Never use floats for money.
- Every assumption made goes into the README "Assumptions" section as you go, not at the end.
- Be honest in the README about which AI tools were used and for what.

## 1. Context and goal

SALIS AUTO is used by car-repair workshops in Riyadh. A **job card** is one car's repair from check-in to delivery.

- The **service advisor** needs a web board to see, search, filter and move job cards.
- The **car owner** needs a phone screen to track the repair and approve or reject the quote.

This is an interview take-home. The reviewers explicitly value, in this order: clean structure, correct Arabic/RTL behaviour, clear reasoning. Feature count comes last.

## 2. Scope

| Area | Priority | Deliverable |
| --- | --- | --- |
| Task 1: Web job-card board | Required | React app, full feature set in section 7 |
| Task 2: Mobile "Track My Repair" | Strongly recommended (simple is fine) | Expo app, section 10 |
| Mock API | Required | In-memory, MSW, section 5 |
| Tests (at least 3) | Required | Section 11 |
| README, screenshots, recording | Required | Section 12 |

**Non-goals:** real backend, authentication, real push notifications, payments, printing, offline support, a design system package.

## 3. Tech stack and why

| Choice | Why (use these in the README "Decisions" section) |
| --- | --- |
| React 18 + TypeScript (strict) + Vite | Required by the brief. Fast dev server and simple config. |
| Tailwind CSS | Required. Its logical utilities (`ms-`, `pe-`, `text-start`, `start-0`) make RTL almost free. |
| TanStack Query | Required. Handles caching, loading and error states, and optimistic updates with rollback. |
| Zustand | Tiny store for UI state only (language, digit style, selected card, stage filter, search text). Server data stays in TanStack Query, never copied into Zustand. |
| Zod | Runtime validation of every API response. Types are inferred from schemas so there is one source of truth. |
| MSW 2 | Intercepts `fetch` at the network layer, so the app code calls real URLs and is identical to production code. Also works in Vitest (node) and React Native. |
| i18next + react-i18next | Works on web and React Native, so translation files are shared. Handles missing keys and interpolation. |
| Vitest + React Testing Library + user-event | Same config as Vite. Tests behaviour, not implementation. |
| pnpm workspaces | One repo for web, mobile and shared code (section 4). |
| Expo (React Native) | Required stack for Task 2, simplest way to run on a simulator or Expo Go. |
| `@fontsource` fonts: IBM Plex Sans Arabic + Inter | Self-hosted (no network needed), good Arabic shapes, pairs well with Latin text. |

Avoid extra UI kits. If an accessible primitive is needed (dialog, tabs), Radix UI primitives are acceptable and must be mentioned in the README.

## 4. Repository structure

Single pnpm monorepo:

```
salis-auto/
  package.json              # root scripts: install, dev, test, typecheck, lint
  pnpm-workspace.yaml
  PRD.md
  README.md
  packages/
    shared/                 # pure TypeScript, no DOM, no React Native imports
      src/
        domain/             # stages.ts, schemas.ts (Zod), types.ts
        money/              # money.ts (+ money.test.ts)
        i18n/               # ar.json, en.json, formatters (date, number, plate)
        api/                # client.ts (fetch + Zod), queries.ts (TanStack Query options)
        mock/               # seed.ts, store.ts, handlers-core.ts (framework-free)
  apps/
    web/                    # Vite + React + Tailwind
    mobile/                 # Expo + React Native
  docs/screenshots/
```

**Root commands (exactly these, documented in the README):**

- Install: `pnpm install`
- Run web: `pnpm dev` (starts the web app with the mock API; no separate server)
- Run mobile: `pnpm dev:mobile`
- Test: `pnpm test` (runs shared and web tests)

**Rule:** `packages/shared` must never import from `apps/*`, `react-dom` or `react-native`. This is what makes code sharing real, and it is the answer to the interview question about sharing code between web and mobile.

## 5. Mock API

Implement the handler logic once in `packages/shared/src/mock/handlers-core.ts` as framework-free functions on an in-memory store. Thin adapters expose it through MSW for the browser (service worker), for Vitest (`msw/node`) and for React Native (`msw/native`). If `msw/native` causes trouble in Expo Go, fall back to a small `fetch` wrapper that routes to the same core and note it in the README.

### Behaviour

- Every request waits a random delay between **300 and 800 ms**.
- About **1 in 10 `advance` requests fail** at random with HTTP 503 and body `{ "code": "TEMPORARY_FAILURE", "message": "..." }`. The random source and failure rate must be injectable so tests are deterministic (for example `createMockApi({ rng, failureRate, delayMs })`).
- Quote decisions fail at the same 10% rate so the mobile error state is demonstrable (assumption, document it).
- The store lives in memory and resets on reload. Web and mobile each have their own store (assumption, document it).

### Endpoints

| Method and path | Behaviour |
| --- | --- |
| `GET /api/job-cards?stage=&q=` | Optional stage filter and search. Returns an array of full job cards **including `lines` and `history`**, so the frontend can compute totals for the list (assumption, document it). |
| `GET /api/job-cards/:id` | One job card. `404` with `{ code: "NOT_FOUND" }` if unknown. |
| `POST /api/job-cards/:id/advance` | Moves to the next stage, appends a history entry with the current time (Asia/Riyadh offset), returns the updated card. `409 { code: "INVALID_TRANSITION" }` if already `READY_FOR_DELIVERY`. May randomly fail (above). |
| `POST /api/job-cards/:id/quote-decision` | Body `{ "decision": "approve" \| "reject" }`. Only valid when stage is `AWAITING_APPROVAL`, otherwise `409`. **Approve** moves the card to `IN_REPAIR`. **Reject** keeps the stage and sets `quoteDecision: "REJECTED"` (assumption: the workshop must revise the quote). Returns the updated card. |

### Server-side search rule

`q` matches **plate, job number, customer name (Arabic and English)**. Both the query and the haystack go through `normalizeSearchText` (in shared, also used client-side if needed):

1. Convert Arabic-Indic digits (٠-٩) and Persian digits to Western digits.
2. Remove tatweel (ـ) and Arabic diacritics (harakat).
3. Normalize alef variants (أ إ آ → ا), alef maqsura (ى → ي), and ta marbuta (ة → ه).
4. Lowercase, collapse whitespace.
5. For plates, also compare with all spaces removed, so `4521` and `ا ب د 4521` and `ابد4521` all match.

Example that must work: searching `العتيبي`, `محمد`, `4521`, `1042`, `jc-2026` and `alotaibi` all find the sample card.

### Seed data

- **At least 14 job cards, 2 or 3 per stage, all six stages covered.**
- `jc_1042` must be exactly the sample from the brief (stage `AWAITING_APPROVAL`, subtotal 45,000 / VAT 6,750 / total 51,750 halalas).
- All customers have Arabic (`nameAr`) and English (`nameEn`) names, for example محمد العتيبي, فهد القحطاني, سارة الغامدي, عبدالله الدوسري, نورة الشمري, خالد الحربي, ريم السبيعي, تركي المطيري, هند الزهراني, سلطان العنزي, منال البقمي, ياسر الشهري, لطيفة الرشيدي, ماجد العسيري.
- Plates use Arabic letters plus digits, for example `أ ب د 4521`, `س ص ط 8834`.
- Realistic mix of makes and models popular in KSA (Toyota, Hyundai, Nissan, Kia, Ford, Honda, Lexus, Chevrolet, GMC, Mazda), years 2016-2025.
- Every card has 2 to 5 service lines, a mix of `LABOUR` and `PART`, with believable halalas prices and `qty` between 1 and 6.
- `history` is consistent with `stage` (one entry per stage reached, increasing timestamps, `+03:00` offset).
- Cards from `IN_REPAIR` onward represent already-approved quotes.
- Technician and workshop are strings as in the sample. Add optional `technicianAr` and `workshopAr` fields to the seed so the Arabic UI shows Arabic names, falling back to the English value when absent (assumption, document it).

## 6. Domain model, schemas and money

### Types and schemas (`packages/shared/src/domain`)

- `STAGES` is a readonly tuple in this exact order: `CHECKED_IN, INSPECTION, AWAITING_APPROVAL, IN_REPAIR, QUALITY_CHECK, READY_FOR_DELIVERY`. `Stage` is derived from it. Export `nextStage(stage): Stage | null` and `stageIndex(stage)`.
- Zod schemas for `JobCard`, `ServiceLine`, `HistoryEntry`, `Customer`, `Car`, and for API error bodies. TypeScript types come from `z.infer`.
- `unitPriceHalalas` and `qty`: `z.number().int()`; prices non-negative, `qty` at least 1.
- History timestamps: `z.string().datetime({ offset: true })`.
- The API client parses every response with the schema. On schema failure throw a typed `ApiValidationError`, which the UI shows as a generic error state (and logs in dev).
- `ApiError` carries `status`, `code`, `message`. The UI maps `code` to a translated message, never shows raw server text.

### Money (`packages/shared/src/money`)

All functions pure and fully unit tested.

- `lineTotal(line) = qty * unitPriceHalalas`
- `subtotal(lines)` = sum of line totals
- `vat(subtotalHalalas)` = 15% rounded half up using **integer maths only**: `Math.floor((subtotal * 15 + 50) / 100)`
- `total(lines)` = subtotal + vat (VAT is calculated once on the subtotal, not per line; assumption, document it)
- `computeTotals(lines) -> { subtotal, vat, total }`
- `formatMoney(halalas, { lang, numerals })` implemented **without floats and without relying on `Intl` currency or numbering-system support** (Hermes on React Native has gaps there). Split into riyals and halalas with integer division, group thousands manually, then localize:
  - English: `SAR 517.50`
  - Arabic: `517.50 ر.س` with Arabic separators when Arabic-Indic digits are on: `٥١٧٫٥٠ ر.س`, thousands separator `٬`
  - Negative values and zero handled.
- `numerals` preference: `"latn"` (Western) or `"arab"` (Arabic-Indic). Default is **Western digits** in both languages (the brief's sample uses Western digits; assumption, document it). A separate `localizeDigits(text, numerals)` helper is used for counts, job numbers (digits only), years and dates.

**Check values that must be tests:** the sample card gives 45000 / 6750 / 51750 halalas, displayed as SAR 450.00 / SAR 67.50 / SAR 517.50 (Arabic: ٤٥٠٫٠٠ / ٦٧٫٥٠ / ٥١٧٫٥٠ ر.س with Arabic-Indic digits).

### Dates

Format with `Intl.DateTimeFormat`, always with `timeZone: "Asia/Riyadh"` and, for Arabic, the locale **`ar-SA-u-ca-gregory`**. The plain `ar-SA` locale defaults to the Islamic (Umm al-Qura) calendar, which would show wrong-looking dates against the sample data. On mobile, if `Intl` support is incomplete, fall back to a small manual formatter in shared using the same output shape.

## 7. Task 1: Web job-card board (required)

### Layout

- **Desktop (1440px):** top bar (logo text, workshop name, language toggle, digit toggle) then stage filter row, then a two-column area: job-card list (takes the remaining width) and detail panel (fixed width around 420px) on the **inline-end** side. In LTR that is the right; in RTL it is the left, achieved with logical CSS and flex/grid, never with separate RTL code.
- **Tablet (768px):** the list is full width. Selecting a card opens the detail as a drawer sliding in from the inline-end edge, with a backdrop, close button, Esc to close, and focus returned to the row that opened it. Check that no horizontal scrolling exists at 768px.
- Use Tailwind `md:`/`xl:` breakpoints. Do not hard-code pixel layouts.

### Features

1. **Job-card list.** Columns: job number, plate, car (make, model, year), customer name, stage badge, technician, total in SAR. Render a table on wide screens; at 768px keep the same columns or collapse to a compact card row (decide and note in README, but never lose information). Customer name uses `nameAr` in Arabic and `nameEn` in English. Total is computed from `lines` with the money helpers.
2. **Stage filter with counts.** Chips in stage order, plus an "All" chip first. Each shows the localized stage name and a count. Counts reflect the current search text (so they always add up to the visible total). Selected chip is clearly indicated and exposed with `aria-pressed` (or a tablist). Stages with zero results stay visible with count 0.
3. **Search** by plate, job number or customer name, debounced about 250 ms, with a clear button. Matching happens in the mock API using `normalizeSearchText` (section 5). Arabic input must work, including typing Arabic-Indic digits.
4. **Detail panel.** Shows header (job number, stage badge), plate, car, customer (name, phone rendered with `dir="ltr"`), technician, workshop, a stage timeline from `history` with localized timestamps, and a service-lines table: description (by language), type (labour or part), qty, unit price, line total, then **subtotal, VAT 15% and total**. Empty state when nothing is selected.
5. **"Move to next stage" button** in the detail panel. Label includes the destination stage name. Disabled with a clear label when at `READY_FOR_DELIVERY`. While the request runs the button shows a spinner and is disabled for that card. On failure show a dismissible error message with a Retry action, and the card is back in its original stage.
6. **Language toggle.** Arabic is default, English alternative. Sets `<html lang>` and `<html dir>`, persists in `localStorage`, switches instantly without reload. Everything translated, including stage names, table headers, buttons, empty/error messages, and dates.
7. **Responsive** 1440 and 768 as above.

### States (every data surface needs all of them)

- **Loading:** skeleton rows (not a lone spinner) for the list, skeleton for the detail panel.
- **Error:** message with Retry for list and detail fetches, and for the advance mutation.
- **Empty:** "no job cards match" with a clear-filters action. Different text when search is the cause.
- **Disabled/pending:** advance button as above.

### Optimistic update with rollback

Use TanStack Query `useMutation` for advance:

- `onMutate`: cancel in-flight queries for the list, snapshot the cached data, move the card to the next stage locally (including a temporary history entry), return the snapshot as context.
- `onError`: restore the snapshot and show the error with Retry.
- `onSettled`: invalidate the list and the card query so the server result wins.
- The list is cached under one query key based on the search text; the stage filter is applied with `select` so counts and the filtered list come from the same data and always agree (the stage param is still supported by the API and used by mobile; document this trade-off in the README).
- Guard against double clicks and rapid advancing on the same card (one in-flight mutation per card).

### Keyboard accessibility

- Everything reachable and operable by keyboard with visible focus rings (use the orange or blue token, with sufficient contrast).
- List rows are focusable and activate on Enter/Space. Arrow Up/Down moves between rows (roving tabindex is fine).
- Stage chips are a toolbar or tablist with arrow key support; arrow direction respects RTL (Left/Right swap in Arabic).
- Drawer: focus trap, Esc closes, focus returns to the trigger.
- Toast/error region uses `aria-live`. Loading regions use `aria-busy`. Buttons never rely on colour alone.

### Visual design

Tailwind theme tokens: navy `#0B1F3B` (top bar, headings, primary text on light), blue `#0A5ED7` (primary actions, selected states, links), orange `#F97316` (accent, focus ring, "awaiting approval" attention, warnings). Stage badges use consistent, accessible colour pairs; check contrast for text on orange (use navy text on orange backgrounds). Clean, dense, professional; no gradients or heavy animations. Respect `prefers-reduced-motion`.

## 8. Arabic and RTL rules (the part reviewers care about most)

**Mechanism:** `document.documentElement.dir` and `lang` follow the language. Everything else follows from logical CSS.

- Use only logical utilities: `ms-*`/`me-*`, `ps-*`/`pe-*`, `start-*`/`end-*`, `text-start`/`text-end`, `border-s`/`border-e`, `rounded-s`/`rounded-e`, `float-start`. Add an ESLint rule or a simple grep check in CI that fails on `\b(ml|mr|pl|pr|left|right)-` and `text-(left|right)` in `apps/web/src`.
- Use `rtl:` variants only for things that genuinely need mirroring: directional icons (chevrons, arrows, "next"), progress arrows, and the drawer slide animation direction.
- **Mixed-direction content:** wrap plates, job numbers, phone numbers, emails, and English car names in `<bdi>` or set `dir="auto"` / `dir="ltr"` so they do not scramble inside Arabic sentences. Plates like `أ ب د 4521` must keep their letter order readable. Use the Unicode-safe approach, no manual reordering.
- **Numbers and dates:** governed by the digit preference (section 6). Currency symbol after the amount in Arabic, before in English.
- **Typography:** Arabic text uses IBM Plex Sans Arabic, slightly larger line-height (about 1.6) than Latin. Never apply letter-spacing or `uppercase` tracking to Arabic text (it breaks joining). Check no clipped ascenders/descenders in badges and buttons.
- **Tables and columns:** column order mirrors automatically; verify the detail panel appears on the correct side, numeric columns align to the logical end, and scrollbars appear on the correct side.
- **Forms:** search input icon and clear button use logical positions; placeholder and typed Arabic text align to the start.
- **Bidirectional text in translations:** keep sentences whole in translation files (no concatenating translated fragments in code), use i18next interpolation.
- Provide Arabic copy that sounds natural for a Saudi workshop setting. Stage names: تم الاستلام، الفحص، بانتظار الموافقة، قيد الإصلاح، فحص الجودة، جاهز للتسليم.

## 9. Digits switch (nice to have, include)

A small toggle in the top bar: Western (123) / Arabic-Indic (١٢٣). Stored in `localStorage`, independent of language. Affects money, counts, dates, job numbers, years, quantities and plate digits where displayed. Search input accepts both digit sets regardless of the display preference.

## 10. Task 2: Mobile "Track My Repair" (recommended, keep it simple)

Expo + React Native + TypeScript (strict). Reuse everything possible from `packages/shared`: schemas and types, stage constants, money helpers, translation JSON, date formatter, API client and query options, and the mock API core.

**Which job card does the customer see?** There is no login. Assumption: the app opens one hard-coded demo card (`jc_1042`) and has a small "demo" control (in a clearly labelled dev menu) to switch between cards in different stages so every state can be shown in a recording.

### Screen contents

1. **Vertical progress tracker** of the six stages. Completed stages are filled with their timestamp from `history`, the current stage is highlighted with orange, future stages are dimmed without a timestamp. Connector line between steps.
2. **Info block:** plate (rendered with correct bidi handling), car (make, model, year), workshop name, technician.
3. **Quote section, only when stage is `AWAITING_APPROVAL`:** service lines (description, qty, line total), subtotal, VAT 15%, total including VAT, then **Approve** and **Reject** buttons calling `quote-decision`. Both buttons show loading state and are disabled while a request is running. Reject asks for a one-step confirmation. After success the screen updates (approve moves to `IN_REPAIR`; reject shows a "quote rejected, the workshop will contact you" notice). Errors show a retry message.
4. **Pull to refresh** with `RefreshControl` re-fetching the card.
5. **Language:** Arabic default, English alternative, with correct RTL.

### RTL on React Native (known pitfalls, handle them)

- Use `I18nManager.allowRTL(true)` and `forceRTL(isArabic)`. **Changing direction requires an app reload.** On language switch, set the direction and reload (`Updates.reloadAsync()` in builds, `DevSettings.reload()` in dev/Expo Go). Persist the language in AsyncStorage so it applies on next launch. Document this limitation and show it in the recording.
- Use `marginStart/marginEnd`, `paddingStart/paddingEnd`, `start/end`, `textAlign: "left"` only when you intend it to flip (RN flips `row` direction automatically under RTL). Never use `marginLeft/marginRight`.
- Mirror directional icons and the tracker's side where needed (for example the vertical line stays on the logical start side).
- Set `writingDirection` for mixed text where required and handle plates/phone numbers the same way as on web.
- Expo Go supports RTL forcing for testing; test both languages on a simulator.

### Interview prep (must be in README under "Call prep")

- **Push notifications on stage change:** the backend publishes a "stage changed" event when a job card advances; a worker sends the push through Expo Push / FCM and APNs to device tokens registered per customer (token saved at login or first launch with user consent); the payload carries `jobCardId` and stage so tapping opens the tracker via deep link; fall back to in-app refresh (polling or WebSocket) when notifications are off; notification text is localized from the user's saved language.
- **Sharing code between web and mobile in one repo:** pnpm monorepo with `packages/shared` (schemas, money, i18n, API client, TanStack Query options, mock core). Only UI differs. Rule: shared code never imports DOM or React Native. Metro needs `watchFolders`/workspace config and TypeScript path settings.
- **React Native vs PWA first, and why:** state a clear opinion with trade-offs. Suggested: for the customer app, a PWA/web link first is the fastest to ship and needs no install (customers click a link in WhatsApp or SMS), works well for status tracking and approval; React Native becomes worth it when reliable push notifications (especially on iOS), camera/photo capture of the car, offline use, or app-store presence are needed. For the technician and advisor tools, web first. Mention that Saudi customers use WhatsApp heavily, which favours link-based flows. Adjust to the author's real opinion.

## 11. Testing

Tooling: Vitest, React Testing Library, user-event, MSW (`msw/node`), jest-dom. **Required: at least 3 tests; deliver more where cheap.** Tests must be deterministic: inject the RNG and set mock delay to 0.

| # | Test | Asserts |
| --- | --- | --- |
| 1 | Money/VAT unit test (shared) | Sample lines give subtotal 45000, VAT 6750, total 51750. Rounding half up on edge values (for example subtotal 1 and 5 halalas and 10 halalas). `formatMoney` outputs `SAR 517.50` in English and `٥١٧٫٥٠ ر.س` in Arabic with Arabic-Indic digits; Western digits variant; zero; thousands grouping. |
| 2 | Component test | Job-card list renders Arabic customer names and totals; stage chips show correct counts; selecting a chip filters; search `العتيبي` narrows the list; empty state appears for no match. Also assert `document.documentElement.dir` is `rtl` by default and `ltr` after switching to English. |
| 3 | Stage-move behaviour | Clicking "Move to next stage": button shows loading, card appears in the new stage, counts update without page reload; forced failure (RNG or MSW override) rolls the card back to the original stage and shows the error with Retry; retry succeeds. |
| 4 | `normalizeSearchText` unit tests (shared) | Alef variants, diacritics, tatweel, Arabic-Indic digits, plate with and without spaces. |
| 5 | Schema test | A malformed API response is rejected with `ApiValidationError`. |
| 6 | Mock API core | Advance from the last stage returns 409; reject keeps the stage. |

Also required before delivery: `pnpm typecheck` and `pnpm lint` pass clean.

## 12. Deliverables checklist

- Private GitHub repo (or zip) with one command each to **install, run and test** (section 4).
- **README.md** with: overview, setup (the three commands plus mobile), project structure, **decisions and why** (library choices from section 3, query-key and optimistic update approach, RTL strategy, money approach, own `formatMoney`), **assumptions** (collected throughout this PRD), **AI tools used and for what** (honest, specific), **what I would do with more time**, and **Call prep** (section 10).
- **Screenshots** in `docs/screenshots/`: Arabic and English, each at desktop (1440) and tablet (768), plus the detail panel open. Optionally generate them with a small Playwright script (`pnpm screenshots`) so they are reproducible.
- **Recordings:** short video of the web app (language switch, search, filter, advance success and failure) and a mobile recording from a simulator or Expo Go (tracker, approve/reject, pull to refresh, Arabic and English).

**More-time ideas for the README:** Storybook for components, Playwright end-to-end tests, virtualized list, URL-synced filters, real i18n pluralization rules, ZATCA-compliant VAT rounding per line, server-driven counts endpoint, offline cache on mobile.

## 13. Acceptance criteria

The work is done only when all of these are true:

- [ ] `pnpm install`, `pnpm dev`, `pnpm test` work on a clean clone; `typecheck` and `lint` pass.
- [ ] 14 or more job cards across all six stages, Arabic names, sample card `jc_1042` exact; its totals read 450.00 / 67.50 / 517.50 SAR.
- [ ] Arabic is the default and the whole UI is mirrored with no physical left/right CSS in the codebase.
- [ ] Plates, phone numbers and English text inside Arabic UI render in the correct visual order.
- [ ] Stage counts always match the visible list and the search text.
- [ ] Searching Arabic text and plates with or without spaces works; Arabic-Indic digits in the query work.
- [ ] Advance shows loading, updates without reload, and on failure rolls back and shows a retry. Failures occur about 10% of the time in manual use.
- [ ] Every API response is validated with Zod; money is integer halalas everywhere.
- [ ] Loading, empty and error states exist for list, detail and mutation.
- [ ] Works at 1440px and 768px with no horizontal page scroll.
- [ ] Keyboard-only use is possible, with visible focus and Esc closing the drawer.
- [ ] Dates show the Gregorian calendar in Asia/Riyadh time in both languages.
- [ ] Digits switch works across money, counts and dates.
- [ ] Mobile: tracker, info, quote with Approve/Reject at the right stage, pull to refresh, Arabic/English with RTL.
- [ ] README is complete and honest about AI tool usage; every assumption is listed.

## 14. Milestones for Claude Code

Do these in order. Commit after each. Do not start the next one until the current one passes typecheck, lint and tests.

1. **Scaffold.** pnpm workspace, `packages/shared`, `apps/web` (Vite, React 18, strict TS, Tailwind with the three colour tokens, fonts, ESLint, Prettier, Vitest). Root scripts.
2. **Domain and money.** Stages, Zod schemas, money helpers, `formatMoney`, `normalizeSearchText`, date formatter. Unit tests 1, 4 and 5.
3. **Mock API.** Seed data (14+ cards), framework-free core with injectable RNG, delay and failure rate, MSW adapters for browser and node, API client with Zod validation. Test 6.
4. **i18n and shell.** i18next with `ar.json` and `en.json`, language and digits stores (Zustand, persisted), `dir`/`lang` effect, top bar with both toggles, responsive page layout.
5. **List, filter, search.** TanStack Query list query, stage chips with counts, debounced search, table, loading/empty/error states. Test 2.
6. **Detail panel and advance.** Detail with lines and totals, timeline, drawer behaviour at 768px, advance mutation with optimistic update and rollback. Test 3.
7. **Accessibility and RTL audit.** Keyboard navigation, focus management, bidi wrapping, logical-CSS grep check, reduced motion, contrast. Manually check both languages at both sizes.
8. **Mobile.** Expo app consuming shared code: tracker, info, quote and decision, pull to refresh, language and RTL reload flow, dev card switcher.
9. **Docs and polish.** README, screenshots (script or manual), recording notes, final run of install, dev, test, typecheck, lint on a clean clone.

## 15. Risks and open assumptions to confirm

- Stage filter counts and the stage API param: counts come from one search-keyed query (section 7). If the reviewer expects the `stage` param to be used by the web app, add a second counts query; this is a small change.
- Default digit style is Western; confirm if Arabic-Indic should be the Arabic default.
- `msw/native` behaviour in Expo Go: fall back to the fetch wrapper if needed.
- Direction change on React Native requires a reload; not avoidable, so show it clearly rather than hide it.
- Avoid spending time on polish before correctness: RTL correctness, money, tests and the README carry the most weight.
