# ARCHITECTURE — Dom Manager (homeappv6edit)

Family/household management SPA: budget, tasks, shopping lists, meal plans + meal base, vehicles, pets, family members. Polish UI. Runs in two modes: Supabase-backed account mode and a localStorage demo mode.

## 1. Tech Stack

- **React 19.2** + **TypeScript 5.9** (strict tsconfig), Vite 7.2, `vite-plugin-singlefile` (single-file build output)
- **Tailwind CSS 4.1** via `@tailwindcss/vite` plugin + `clsx`/`tailwind-merge` (`src/utils/cn.ts`)
- **Supabase JS v2.99** — auth (signUp/signIn/reset/updateEmail/delete) + data tables; two clients: anon (normal ops) and optional `service_role` admin client for account deletion (env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_SERVICE_ROLE_KEY`)
- **lucide-react** icons, Inter font via Google Fonts (`index.html`)
- No router — section state is internal (`useState` in `App.tsx`); no backend of its own (Supabase only)
- Node scripts `download.js` / `list.js` (axios GitHub repo download helpers, not part of the app)
- **Hosting: Vercel** — build `vite build`, deploy static artifact; Supabase env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_SERVICE_ROLE_KEY`) are configured **directly in Vercel project settings** (production), bundled at build time by Vite — same `.env` format is used locally

## 2. File-by-File Purpose & Connections

### Entry & shell
- `index.html` — title "Dom Manager – Zarządzaj Domem", `#root` + `#modal-root`, loads `/src/main.tsx`
- `src/main.tsx` (13 L) — mounts `<AuthProvider><App/></AuthProvider>` into `#root`
- `src/App.tsx` (348 L) — root + layout. Mode machine `AppMode = 'auth' | 'demo' | 'app'`:
  - Initial mode read from `localStorage['dom-manager-auth']` (+ legacy `sb-*-auth-token` fallback) with `expires_at` check to skip login flash
  - `useEffect` syncs mode with `useAuth()`; 800 ms grace buffer before showing login (iOS slow session restore)
  - `AppLayout` — sidebar + sticky header (breadcrumb "Dom Manager / section", task/person counts, logout/demo buttons) + `<main>` switch over `active` section; `useScrollLock` for mobile sidebar
  - `LocalApp` wraps `useLocalData()`; `SupabaseApp` wraps `useSupabaseData(user.id)` and casts result to the same shape as `useLocalData()` so `AppLayout` is provider-agnostic
- `src/components/Sidebar.tsx` (139 L) — nav list with `sectionTitles`-style labels, mobile drawer state
- `src/components/Dashboard.tsx` (357 L) — read-only overview aggregating all entities (month tasks, today's meals, upcoming vehicle/pet service dates via `daysUntil`, PLN formatting); `onNavigate` deep-links to sections
- `src/components/SupabaseSetup.tsx` (143 L) — setup/status helper UI (not referenced from App.tsx imports; standalone)

### Auth layer
- `src/lib/supabase.ts` (33 L) — `isSupabaseConfigured` flag (validates env placeholders), anon `supabase` client with `storageKey: 'dom-manager-auth'` and URL session detection, `supabaseAdmin` (service_role) or `null`
- `src/lib/AuthContext.tsx` (232 L) — `AuthProvider`/`useAuth`: session bootstrap from localStorage + `getSession()` + 4 s timeout; `onAuthStateChange` handles `PASSWORD_RECOVERY`, `SIGNED_IN`, `USER_UPDATED`, `SIGNED_OUT`; `ensureFamilyRecord` inserts a `families` row per user on sign-in; `deleteAccount` re-authenticates with password, calls RPC `delete_user_data`, then `supabaseAdmin.auth.admin.deleteUser` (errors in Polish, mapped from Supabase messages); `updateEmail` has a 10 s `Promise.race` timeout
- `src/components/AuthScreen.tsx` (351 L) — login/register/reset-password form, Polish error translation, "demo mode" button → `onDemoMode`
- `src/components/ResetPasswordScreen.tsx` (148 L) — shown when `isPasswordRecovery` (link from password-reset email), calls `updatePassword`
- `src/components/DeleteAccountModal.tsx` (184 L) — password confirmation modal wired to `deleteAccount`

### Data layer (the core)
- `src/types.ts` (114 L) — all entity types: `Transaction`, `Task` (incl. `dueDateEnd` ranges), `Meal`, `MealBaseItem`, `Vehicle`, `Pet`, `Member`, `ShoppingList`/`ShoppingItem`, `Section`
- `src/lib/useSupabaseData.ts` (314 L) — generic `useTable<T>(table, userId, fromRow, toRow)`: `select *` filtered by `user_id`; `setItems` diffs old vs new state into **deleted → delete, added → upsert, updated → update** (JSON.stringify comparison), always scoped by `user_id`; per-entity camelCase↔snake_case transforms (e.g. `assignedTo`↔`assigned_to`, `licensePlate`↔`license_plate`); tables: `transactions`, `tasks`, `meals`, `meal_base`, `vehicles`, `pets`, `members`, `shopping_lists` (items stored as JSON string) + `families` (name only, single row per user)
- `src/lib/useLocalData.ts` (56 L) — demo mode: `useLocalStorage` hook per entity under `dm_*` keys; setters wrapped as async to match the Supabase interface; `loading: false`

### Features (sections)
All sections follow the same pattern: local form state → `Modal`/`ConfirmDialog` → `setX(...)` passed down from `AppLayout`.
- `sections/Budget.tsx` (521 L) — monthly income/expense transactions, month navigation, PLN/date `pl-PL` formatting, assigned by member first names
- `sections/Tasks.tsx` (536 L) — calendar month view (`toYMD`/`getDaysInMonth`/`getFirstDayOfWeek`), tasks with due ranges (`taskCoversDate`), status/priority, assignment to members
- `sections/Shopping.tsx` (533 L) — multiple lists, add/edit/delete items, check/uncheck, delete-checked, filter
- `sections/Meals.tsx` (664 L) — calendar meal planner; meals per day badge; save meal to base (`saveToBase`), add from base (`addBaseItemToDay` via `MealBasePicker`); local `MealCard`
- `sections/MealBase.tsx` (567 L) — reusable meal base CRUD + exported `MealBasePicker` modal; week helpers (`nextMonday`)
- `sections/Vehicles.tsx` (401 L) — vehicle records: service/inspection dates, mileage, insurance
- `sections/Pets.tsx` (595 L) — pet records with health tracker (`HealthTracker`, `HealthFormRow`): vaccinations, deworming, tick protection with dates, vet visits, age calc
- `sections/Members.tsx` (425 L) — family members CRUD, family name editing, birthday countdown/age
- `sections/Settings.tsx` (233 L) — email change (via `updateEmail`), sign out, delete account (opens `DeleteAccountModal`); hides account actions in demo mode
- `components/Modal.tsx` (87 L) + `ConfirmDialog.tsx` (85 L) — portal modals into `#modal-root`, Escape-to-close, scroll lock
- `components/MealDetailModal.tsx` (147 L) — meal ingredient list split/rendering

### Utils & misc
- `src/utils/id.ts` (5 L) — `newId()`; `src/utils/cn.ts` (6 L) — `clsx`+`tailwind-merge`
- `src/hooks/useScrollLock.ts` (29 L), `useIOSHeightFix.ts` (3 L)
- `src/data/initialData.ts` (10 L) — seed/placeholder
- `src/index.css` (98 L) — global styles; `vite.config.ts` (19 L) — react + tailwind + singlefile plugins
- Docs: `DELETE_ACCOUNT_SQL.md` (SQL for the `delete_user_data` RPC), `SUPABASE_SETUP2.md` (setup guide, 497 L), `.env` (Supabase keys, local only — nie commitowany)

### Deployment (Vercel)
- `npm run build` → `vite build` z `vite-plugin-singlefile`; Vercel serwuje statyczny artefakt z `dist/`
- Klucze Supabase (`VITE_*`) ustawione bezpośrednio w ustawieniach projektu na Vercelu — trafiają do bundla przy build-time (nie są odczytywane runtime'owo)
- Konsekwencja: klucz `VITE_SUPABASE_SERVICE_ROLE_KEY` jako `VITE_*` ląduje w kodzie klienta — obejście: `supabaseAdmin` tworzony tylko gdy klucz jest ustawiony i służy wyłącznie do `deleteAccount`; note do security: service_role w bundlu frontend to znany kompromis tego projektu
- Bez middleware/API routes — cała logiką serwerową zaopinirowana jest przez Supabase (RLS + RPC `delete_user_data`)

### Core Data Flow
```
main.tsx → AuthProvider (session from localStorage + onAuthStateChange)
  → App (mode: auth | demo | app, localStorage session sniff + grace buffer)
    ├─ demo: useLocalData (dm_* localStorage) ──┐
    └─ app:  useSupabaseData(user.id) ──────────┤
                                                 ▼
                              AppLayout (identical setter shape)
                                                 ▼
   Sidebar nav → active section → <Section data, setX, ...>
                                                 ▼
   Section CRUD → setX(next) → Supabase diff-sync (delete/upsert/update,
   user_id-scoped) OR localStorage write; UI re-renders from hook state
```
Auth events (sign-in/sign-out/recovery) flow back through `AuthContext` → `App` mode switch → mount/unmount of data layer.

## ROADMAP & PROGRESS
Status: All milestones complete

### 2026-12-11 Web Push (milestone — done)
- Subskrypcje urządzeń (`push_subscriptions` + RLS), service worker, dzwonek w nagłówku, Edge Function `send-push`, dziennik `push_send_log`, rotacja kluczy po stronie klienta.
- Wdrożone na produkcji (migracje `db push --remote --yes`, sekrety VAPID, deploy funkcji); odbiór powiadomienia potwierdzony na iPhonie i na desktopie.
- Szukaj szczegółów i pułapek w sekcji „Web Push (dodatek 2026-01-01)" poniżej.

### 2026 Supabase CLI setup (milestone)
- Cel: zmiany schematu robi agent przez CLI, nie przez dashboard.
- Zrobione: `supabase/` + `config.jsonc` (project_id setdkaqucmttyqgagykv), link do projektu homeapp, baseline `supabase/migrations/00000000000000_baseline_remote_schema.sql` (9 tabel, 49 polityk RLS, 4 funkcje; wygenerowany z produkcji przez `db query --remote`), repair oznaczony jako applied na produkcji, `supabase gen types typescript --linked` -> `supabase/schema.types.ts` (558 linii), skrypt `npm run db:types`.
- Ograniczenia: brak Dockera na tej maszynie -> `db pull/dump/diff` nie działają; zdalne SQL idzie przez `supabase db query --remote [--read-only]`, `db push --remote --yes` do przetestowania przy pierwszej zmianie.
- Ryzyko znane: `VITE_SUPABASE_SERVICE_ROLE_KEY` w `.env` i w kliencie (`src/lib/supabase.ts`, `AuthContext.tsx`) — service_role w bundlu = obchód RLS; do przepysania na anon + RLS/RPC.
- Następne: pierwsza realna migracja schematu + `db push --remote`.
## Web Push (dodatek 2026-01-01)
- `supabase/migrations/20260101000000_push_subscriptions.sql` — tabela `push_subscriptions` (user_id, endpoint unique, p256dh, auth) + RLS "własne wiersze" na select/insert/update/delete.
- `public/sw.js` — service worker: zdarzenie `push` pokazuje powiadomienie, `notificationclick` fokusuje/otwiera aplikację.
- `src/lib/push.ts` — rejestracja SW, `subscribeToPush`/`unsubscribeFromPush`/`sendTestPush`, klucz VAPID z `VITE_VAPID_PUBLIC_KEY`.
- `src/components/NotificationsBell.tsx` — dzwonek w nagłówku (włącz/wyłącz), montowany w `App.tsx` tylko w trybie Supabase. Po potwierdzeniu dostarczenia przycisk „Test" został usunięty (2026-02-01); automatyczny push powitalny po włączeniu zostaje.
- `supabase/functions/send-push/index.ts` — Edge Function (Deno, `npm:web-push@3`): wysyła do wszystkich subskrypcji zalogowanego użytkownika, usuwa wygasłe (404/410), zapisuje każdą próbę do `push_send_log` (diagnostyka iOS bez logów urządzenia). Wdrożenie: `supabase functions deploy send-push`; sekrety `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`. Klucz prywatny NIGDY w kodzie klienta.
- `supabase/migrations/20260101010000_push_send_log.sql` — tabela `push_send_log` (user_id, endpoint, result, error): dziennik prób wysyłki; select tylko dla właściciela, wiersze pisze Edge Function.
- **Pułapki wyłapane w trakcie wdrożenia (potwierdzone testami, 2026-12-11):**
  - CORS: odpowiedź OPTIONS musi zawierać `apikey` (i `x-supabase-api-version`) w `Access-Control-Allow-Headers` — `supabase.functions.invoke` wysyła oba; bez tego przeglądarka blokuje każde wywołanie w preflighthu i funkcja nigdy nie startuje (pusty log, cichy błąd).
  - Subject VAPID: Apple odrzuca `403 BadJwtToken` gdy subject wskazuje na nierealną domenę (`mailto:...@localhost`, `.local`) — Google/WNS tego nie łapią, więc problem widać tylko na iOS/macOS. Stąd `VAPID_SUBJECT=https://homeapp-two.vercel.app` (issue web-push-libs/web-push#947).
  - Rotacja kluczy VAPID: po zmianie pary stare subskrypcje podpisują się starym kluczem i nigdy nie dostarczają. `subscribeToPush` porównuje `sub.options.applicationServerKey` z bieżącym kluczem publicznym i przy rozbieżności robi unsubscribe + ponowną subskrypcję; stare wiersze z bazy są kasowane ręcznie (`push_send_log` pokazuje 403 na starych endpointach).
  - `supabase.auth.getUser()` w funkcji odrzuca token service_role (401) — testowanie z CLI wymaga tokena użytkownika; do weryfikacji łańcucha służy lokalna wysyłka `web-push` w `.pi/tmp/wpush` na realnej subskrypcji z bazy.
- Status: **działa end-to-end, zweryfikowane odbiorem na iPhonie (PWA z ekranu domowego, iOS)**; na przeglądarce desktop (Windows/WNS) również.
- Następne (niezrobione): prawdziwe wyzwalacze — przypomnienia o zadaniach z `due_date` przez `pg_cron` + `pg_net` (ZROBIONE: digest poranny `daily-digest`, patrz ROADMAP); osobno: wyprowadzenie `service_role` z klienta (7 findings auditu).

### 2026-02-01 Digest poranny o 8:00 (milestone — done, WDROŻONE)
- Cel: sekcja „Powiadomienia" w dashboardzie i push ranny pokazują TE SAME „najpilniejsze" pozycje.
- `src/lib/digest.ts` — JEDNO ŹRÓDŁO REGUŁ pilności (przeterminowane/zbliżające zadania, wysoki priorytet, przeglądy i ubezpieczenia, wizyty weterynarza/szczepienia/odrobaczenie/kleszcze, urodziny, ujemny budżet); sortowane czerwone→żółte→niebieskie. Używany przez `Dashboard.tsx` (klient) i przez Edge Function `daily-digest` (serwer) — plik tylko-typy, bundle'owalny przez esbuild CLI (zweryfikowane: `esbuild --bundle` funkcji, 11,5 kB, 0 błędów).
- `src/lib/rowMappers.ts` — mapery snake_case↔camelCase wyciągnięte z `useSupabaseData.ts` (bez Reacta), współdzielone z funkcją Deno.
- `supabase/functions/daily-digest/index.ts` — nowa Edge Function: dla każdego usera z `push_subscriptions` liczy digest i wysyła JEDEN push „Dzień dobry ☀️" (top 3 + „(+N więcej)"), idempotentna przez `daily_digest_sent`, log do `push_send_log`, sprzątanie 404/410. Auth: tylko `Bearer <service_role_key>` (Vault).
- `supabase/migrations/20260201000000_daily_digest.sql` — rozszerzenia `pg_cron` + `pg_net`, tabela `daily_digest_sent` (PK user_id, RLS select own) i 3 harmonogramy: `0 6 * 6-10 *` (CEST) + `0 7 * 1-5 *` + `0 7 * 11-12 *` (CET) = 8:00 Europe/Warsaw przez cały rok (gratulacje: zakresy bez zawijania przez granicę roku).
- Wdrożenie (2026-12-11, wykonane przeze mnie): `db push --remote --yes` (3 joby cron widoczne w `cron.job`), klucz service_role w Vault (`service_role_key`), `functions deploy daily-digest`.
- Pułapka wdrożeniowa: porównanie `Authorization` ze zmienną env `SUPABASE_SERVICE_ROLE_KEY` zwróciło 401 mimo poprawnego klucza — funkcja nie zależy już od tej zmiennej: klient tworzony jest z tokena wywołującego (service_role omija RLS, jedno zapytanie = autoryzacja + klient roboczy). Druga pułapka: bundler na serwerze nie resolve `../types` przy zwykłym imporcie interfejsów — w `rowMappers.ts` obowiązuje `import type`.
- Weryfikacja end-to-end (2026-12-11): wywołanie z kluczem → `{"ok":true,"delivered":1,...}` (realny push odbierany), ponowne wywołanie → `pending:0` (idempotencja), błędny token → 401. Odbiór pusha potwierdzony przez użytkownika.
- Weryfikacja lokalna: `tsc --noEmit` OK, `npm run build` OK (4,23 s), esbuild bundle funkcji OK, audit-supabase bez CRITICAL.
- 2026-12-12: tytuł pusha zmieniony z „Dobre rano ☀️” na „Dzień dobry ☀️” w `daily-digest/index.ts`; `functions deploy daily-digest --yes` → „Deployed Functions”, wywołanie testowe 200 + `push_send_log` `sent`×3, odbiór pusha potwierdzony przez użytkownika.
