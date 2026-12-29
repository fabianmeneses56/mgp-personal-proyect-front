# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Expo (React Native) app for tracking workout categories and exercises, using Expo Router for navigation. The backend is a separate API ("mgp") consumed via axios; there is no backend code in this repo.

## Commands

```bash
npm install            # install dependencies
npm run start          # expo start (dev server, opens Expo Go/simulators)
npm run start:prod-api # same, but forcing the API URLs from .env.production
npm run ios            # expo run:ios
npm run ios:prod-api   # expo run:ios, forcing the API URLs from .env.production
npm run android        # expo run:android
npm run web            # expo start --web
npm run lint           # expo lint (eslint-config-expo flat config)
npm run reset-project  # moves starter app/ to app-example/ and creates a blank app/ (do not run unless asked)
npm test                # jest (jest-expo preset) — runs the full suite once
npm run test:watch      # jest --watch
npm run test:coverage   # jest --coverage
npm run test:e2e        # Maestro E2E suite against the iOS simulator (see "E2E tests" below)
```

Tests live in `__tests__/` folders next to the code they cover (e.g.
`core/auth/actions/__tests__/auth-actions.test.ts`), plus a root `test-utils/`
for shared fixtures (`test-utils/fixtures.ts`) and the React Query test wrapper
(`test-utils/query-wrapper.tsx`). `core/*/actions` tests mock the shared axios
instance with `jest.mock("@/core/api/mgpApi", () => ({ mgpApi: { get: jest.fn(), ... } }))`
and assert against the mocked method; `core/api/__tests__/mgpApi.test.ts` is the
one exception, using `axios-mock-adapter` against the real instance to exercise
its request/response interceptors. Global mocks (`expo-secure-store`,
`expo-router`, `Alert.alert`) live in `jest.setup.ts`.

## E2E tests (Maestro)

Flows live in `.maestro/` as declarative YAML, one file per user flow
(`01-login-fallido.yaml` … `09-logout.yaml`, plus the shared subflow
`.maestro/shared/_ensure-logged-out.yaml`). Maestro CLI is a machine-level
install, not an npm dependency:

```bash
curl -fsSL "https://get.maestro.mobile.dev" | bash
maestro --version   # verify the install; add ~/.maestro/bin to PATH if needed
```

`npm run test:e2e` runs `scripts/e2e-with-env.js`, which reads
`E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` from `.env` (Maestro itself does not
read `.env` files) and invokes `maestro test .maestro/ -e EMAIL=... -e
PASSWORD=...`. It exits early with a clear error if those vars are missing.
Pass a specific flow or folder as an argument to run a subset, e.g. `node
scripts/e2e-with-env.js .maestro/03-crear-categoria.yaml`.

Preconditions (not automated by the script):

- The app is installed on the iOS simulator (`npm run ios`).
- Metro is running.
- The LAN development backend (the one `.env.development` points at) is up.
- `.env` has `E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` for a disposable test
  account on that backend.

Every flow launches with `clearState: true` and is independent — no flow
relies on state left by another, and each can be run alone. Flows that
create data generate a unique per-run suffix (`E2E Cat ${suffix}`, `E2E Ex
${suffix}`) since the test account's data is never cleaned up between runs.
iOS's keychain can survive `clearState`, which would leave the app already
authenticated; `shared/_ensure-logged-out.yaml` guards against that by
logging out first if the home screen is visible on launch.

E2E is iOS-simulator-only, local-only (no CI), and out of scope for Jest —
see `specs/12-tests-e2e-maestro.md` for the full rationale.

## Environment

Config is read from `.env*` files via `EXPO_PUBLIC_*` vars (see `core/api/mgpApi.ts` +
`core/api/resolveApiUrl.ts`). None of them are versioned; each has a committed
`.example` template (`cp .env.development.example .env.development`, etc.).

- `.env` — shared across modes: `E2E_TEST_EMAIL`, `E2E_TEST_PASSWORD`
- `.env.development` — `EXPO_PUBLIC_STAGE=dev` plus `EXPO_PUBLIC_API_URL_IOS` /
  `EXPO_PUBLIC_API_URL_ANDROID` (LAN IP, selected by `Platform.OS`)
- `.env.production` — `EXPO_PUBLIC_STAGE=prod` plus `EXPO_PUBLIC_API_URL` (deployed API)

Expo resolves these by `NODE_ENV`, highest priority first:
`.env.${NODE_ENV}.local` → `.env.local` → `.env.${NODE_ENV}` → `.env`. Expo CLI sets
`NODE_ENV` itself: `development` for `expo start`/debug builds, `production` for
`expo export`, Release builds and EAS Build.

Vars already present in the shell environment always win over the files. That is what
`scripts/start-with-env.js` (behind `npm run start:prod-api` / `npm run ios:prod-api`)
relies on to run a _development_ bundle against the production API without flipping
`NODE_ENV`. Since `EXPO_PUBLIC_*` values are inlined at bundle time, restart Metro
(`npx expo start --clear`) after switching environments.

EAS Build only uploads git-tracked files, so `.env.production` will not reach the
builder — those values must be set as EAS Environment Variables when `eas.json` is added.

## Release (iOS / TestFlight)

Production iOS builds and TestFlight submission run on EAS Workflows, triggered by
pushing a version tag. See `specs/14-cd-release-testflight.md` for the rationale.

To cut a release: bump `expo.version` in `app.json`, merge it to `main`, then tag
that commit with the same version prefixed with `v`:

```bash
git tag v1.1.0
git push origin v1.1.0
```

That runs `.eas/workflows/release-testflight-on-tag.yml` on EAS, in three jobs:

1. `verify_version` — fails if the tag does not match `expo.version` in `app.json`,
   before spending a build. Skipped on manual runs, where `github.ref_name` is a
   branch rather than a tag.
2. `build_ios` — `production` profile, certs/provisioning managed by EAS.
3. `submit_ios` — uploads the build to App Store Connect / TestFlight, using the
   `submit.production` profile in `eas.json` (`ascAppId`). This is a `type: submit`
   job on purpose: the `type: testflight` job only accepts an EAS build (`build_id`)
   on paid plans. The trade-off is that the release notes ("What to Test") are not
   set from the workflow — write them in App Store Connect.

To re-run a failed release without moving the tag:

```bash
npx eas-cli workflow:run release-testflight-on-tag.yml
```

The iOS `buildNumber` is not tracked in the repo: `eas.json`'s `production` profile
has `appVersionSource: "remote"` and `autoIncrement: true`, so EAS increments it on
every build. `version` in `app.json` is the marketing version and is bumped manually —
`verify_version` exists to catch forgetting that bump.

Preconditions (already set up; check these first if a release fails):

- `npx eas-cli env:list --environment production` includes `EXPO_PUBLIC_API_URL`
  pointing at the deployed backend (these `EXPO_PUBLIC_*` values are inlined at build
  time — `.env.production` itself never reaches EAS Build, since it only uploads
  git-tracked files).
- Active Apple Developer Program membership, with the App Store Connect API key
  stored in EAS.
- `submit.production.ios.ascAppId` in `eas.json` matches the App Store Connect record.

Tagging is the only automated path to a build. There is deliberately no
build-on-merge workflow: one used to run a `preview` build on every push to `main`,
but with tag-based releases it rebuilt the same code minutes before the release
build, against the same production API, and nobody installed the result. It was
removed in spec 14 and is recoverable from git history.

## Web app (`web/`)

A separate Vite + React + TypeScript project (not Expo Web) where the user keeps a
monthly follow-up: date, diet / InBody / routine PDFs, InBody values, body photos and
comments. It signs in with
the same account as the mobile app but shows none of its workout data. See
`specs/17-version-web-seguimiento.md`.

```bash
cd web
npm install
cp .env.example .env.development   # then set API_PROXY_TARGET to the dev backend
npm run dev                        # also: build, lint, typecheck, test (Vitest)
```

- It has its own `package.json`, lockfile, ESLint config and CI job. The root
  `tsconfig.json`, `eslint.config.js` and `jest.config.js` exclude `web/`, and
  `@/*` maps to `web/src/*` inside it.
- Same layers as the mobile app: `src/app` (routes and screens), `src/core`,
  `src/presentation`, `src/helpers`. Styling is CSS Modules plus the variables in
  `src/presentation/theme/tokens.css`.
- `tokens.css` is a copy of `constants/palette.ts`. When a color changes there, change
  it here too: `tokens.test.ts` fails otherwise. `palette.ts` must not import
  `react-native`, or that test can't load it.
- Tracking records use `/tracking-records`; creating and editing send
  `multipart/form-data`. `src/core/tracking/tracking-record.mapper.ts` converts between
  the backend's shape and the web's (`comments` is `null` there, `""` here). To remove a
  PDF, `PATCH` lists it in `removeFiles`; `POST` rejects that field.
- Body photos go in `photos` (repeated, 10 per request) and are removed with
  `removePhotos` (`PATCH` only). Always pass them through `src/helpers/shrink-photo.ts`
  first: it is what strips the GPS location, the backend does not.
- InBody values (`inbodyValues`) are typed by hand in the record form, never read from the
  PDF. They travel as a JSON field; the web sends it only when it changed, and empty to
  clear it. `src/presentation/tracking/components/inbody/` holds the body, the history
  chart and the inputs; its colors are in `src/presentation/theme/inbody.css` because
  they don't exist in the mobile palette.
- `/comparar?tipo=&a=&b=` shows the same kind of PDF, or the photos, of two records side
  by side. The comparison lives in the URL and `pick-comparison.ts` fills in whatever is
  missing or invalid. Phones can't embed PDFs, so there each side links to its file
  (`PdfFrame`). See `specs/18-web-comparar-y-visor-fotos.md`.
- The portions list on the home is a fixed PDF in the R2 bucket, not backend data: its URL
  is `PORTIONS_PDF_URL` in `TrackingListScreen.tsx`, built on `VITE_BUCKET_URL` (the
  bucket's public URL, kept out of the repo: `.env.development` locally, `web/.env` on the
  VPS, where `docker compose` refuses to run without it). Don't commit the PDF (third-party
  material, public repo). See `specs/20-web-listas-de-porciones.md`.
- Photos open in `PhotoViewer` (full screen, own `<dialog>`), never in a new tab.
- Record dates are `"YYYY-MM-DD"` strings. Use `src/helpers/dates.ts`, never
  `new Date("YYYY-MM-DD")`, which shows the previous day in the Americas.
- `/api` is always same-origin, so CORS never shows up: Vite proxies it in development
  and the VPS's Caddy does in production.
- It is published at `https://seguimiento.<DOMAIN>` on the same VPS as the backend. To
  deploy, on the VPS: `git pull`, then `cd web && docker compose up -d --build`. There is
  no automatic deploy. The container (`web/Dockerfile`, `web/Caddyfile`) only serves the
  static build over the Docker network `edge` as `mgp-web`; the subdomain, HTTPS and the
  `/api` proxy live in the `Caddyfile` of the `mgp-app-backend` repo.
- `react-router` stays on 7 and `jsdom` on 29: newer majors need Node ≥ 22.22.

## Architecture

The codebase follows a layered structure that cuts across `core/`, `presentation/`, and `app/`:

- **`app/`** — Expo Router file-based routes only. Screens here import everything else; they should not contain API or business logic beyond data shaping for display.
  - `app/_layout.tsx` — root layout: sets up `QueryClientProvider` (React Query) and navigation `ThemeProvider`.
  - `app/auth/` — login route, outside the authenticated group. (There is no
    register route — see "Known inconsistencies" below.)
  - `app/(mgp-app)/` — authenticated route group. `_layout.tsx` here (`CheckAuthenticationLayout`) gates the whole group on `useAuthStore().status`: shows a spinner while `"checking"`, redirects to `/auth/login` when `"unauthenticated"`, otherwise renders the `Stack` for `(home)/index`, `category/[id]`, `exercise/[id]`.
- **`core/`** — domain logic, organized by feature (`auth`, `categories`, `exercises`, `activity`, `mobility`), each with:
  - `actions/` — plain async functions that call the API directly via `mgpApi`, returning data and throwing `Error` on failure. The `catch` must delegate to `throwApiError(error, "<mensaje por defecto>")` from `core/api/api-error.ts` — never re-implement the `isAxiosError` → `response.data.message` extraction inline. `auth-actions.ts` is the one exception: it swallows errors and returns `null`, because `useAuthStore` depends on that contract (see `specs/09-errores-login-diferenciados.md`).
  - `interface*/` — TypeScript interfaces for the domain shape (e.g. `Category`, `Exercise`, `User`).
  - `core/api/mgpApi.ts` — single shared axios instance. A request interceptor attaches `Authorization: Bearer <token>` from `SecureStorageAdapter` for every request except `/auth/login`.
  - `core/api/api-error.ts` — `getApiErrorMessage(error, fallback)` pulls the backend message out of an axios error (`response.data.message`, string or the first entry of a `string[]` for NestJS validation errors) and falls back to the given text otherwise; `throwApiError(error, fallback)` returns `never` and throws that message as an `Error`. The message ends up in `onError: (e) => showAlert("Error", e.message)`, so it is user-facing and written in Spanish.
- **`presentation/`** — feature-aligned hooks, stores, and components that the `app/` screens consume.
  - `presentation/<feature>/hooks/` — React Query wrappers around `core/<feature>/actions` (e.g. `useCategories` = `useQuery`, `useCategory` = `useMutation` that creates/updates a category and invalidates the `["categories"]` query key on success).
  - `presentation/activity/` — `useActivity` (`useQuery` on `["activity"]`, wraps `core/activity/actions/get-activity.action.ts`), `utils/group-activity-by-day.ts` (groups items into "Hoy"/"Ayer"/date sections by local day), and the `ActivityRow`/`ActivityHeaderButton` components consumed by `app/(mgp-app)/activity.tsx`.
  - `presentation/mobility/` — the general "Estiramiento y movilidad" section (PDFs and photos, not tied to a category; reached from `MobilityHomeCard` on the home). `useMobilityFiles` (`useQuery` on `["mobility-files"]`), `useUploadMobilityFile` / `useDeleteMobilityFile` (update that cache directly with `setQueryData` and invalidate it), `usePickMobilityFile` (`expo-image-picker` + `expo-document-picker`), consumed by `app/(mgp-app)/mobility.tsx`. See `specs/16-seccion-movilidad.md`.
  - `presentation/auth/store/useAuthStore.ts` — Zustand store holding `status` (`"checking" | "authenticated" | "unauthenticated"`), `user`, `token`. `checkStatus()` calls `authCheckStatus()` against `/auth/check-status` on app mount; `login()` and `logout()` go through `changeStatus()`, which is also responsible for persisting/clearing the token via `SecureStorageAdapter`.
  - `presentation/theme/` — design primitives shared across the app: `Themed*` components (`ThemedText`, `ThemedView`, `ThemedButton`, `ThemedTextInput`), the color hooks described below, and platform-specific files (e.g. `use-color-scheme.web.ts`).
  - `presentation/common/components/` — cross-feature components that aren't design primitives: `AddNewButton`, plus the screen-state components `StateCard` (shared card chrome), `EmptyState` (title + optional description) and `ErrorState` (message + retry, `variant="card" | "inline"`). Screens must not hand-roll a "No pudimos cargar… / Reintentar" block — use `ErrorState`; use `variant="inline"` when the state already sits inside a card. See `specs/15-estados-error-vacio-centralizados.md`.
- **`helpers/adapters/secure-storage.adapter.ts`** — `SecureStorageAdapter` wraps `expo-secure-store` with an in-memory cache layer; this is the only place auth tokens are persisted/read.

### Reading theme colors

`const colors = useThemeColors()` returns the whole palette for the active scheme in one
call. Reference tokens by their canonical name (`colors.textMuted`) — don't alias them
into local variables. The returned object is a module-level constant, so it is stable as
a `useMemo`/`useCallback` dependency.

In `constants/palette.ts` (re-exported by `constants/theme.ts`) the `light` object
defines the shape: `ThemeColors` is derived from it and `dark` is typed with it, so a token missing from either scheme fails to
compile.

`useThemeColor(props, token)` remains only for the `light`/`dark` prop override, used
just by `ThemedText` and `ThemedView`.

### Data flow pattern

`app/` screen → `presentation/<feature>/hooks` (React Query) → `core/<feature>/actions` (axios call via `mgpApi`) → backend. Mutations invalidate the relevant React Query key (commonly `["categories"]`) rather than manually patching cache, except where screens optimistically append to local state (see `category/[id].tsx`'s `exerciseMutation.onSuccess`).

### Path aliases

`@/*` maps to the repo root (configured in `tsconfig.json`), e.g. `@/core/api/mgpApi`, `@/presentation/theme/components/themed-text`.

### Known inconsistencies to be aware of

- `core/categories/actions/create-update-category.action.ts` has a TODO/no-op branch for updating an existing category (`category.id && category.id !== "new"` just logs `"pending"` and falls through to create) — update is not actually implemented yet.
- Auth register flow has a `// TODO: Tarea: Hacer el register` in `core/auth/actions/auth-actions.ts`, but there is no `app/auth/register/` route (removed in spec 13; the stub is recoverable from git history when the real register spec lands).

### agent-device

use agent-device only for app/device automation tasks.
Before planning device work, run `agent-device --version` and read `agent-device help workflow`.
For exploratory QA, read `agent-device help dogfood`.
For logs, network, audio, traces, or runtime failures, read `agent-device help debugging`.
For React Native component trees, props/state/hooks, slow renders, or rerenders, read `agent-device help react-devtools`.
For React Native JavaScript heap growth, heap snapshots, or retained-object leaks, read `agent-device help cdp`.
For React Native apps, overlays, Metro/Fast Refresh blockers, and routing to React DevTools or debugging evidence, read `agent-device help react-native`.

Use the CLI in the integrated terminal.
If `agent-device` is not on PATH but the user installed it globally in another shell, resolve the absolute binary path instead of using `npx -y agent-device@latest`.
Prefer `open -> snapshot -i -> act -> re-snapshot -> verify -> close` where supported; otherwise follow target-specific help.
Keep mutating commands against one session serial.
