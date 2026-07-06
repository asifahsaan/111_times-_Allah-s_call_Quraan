# Build Log — 111 Qur'an V1

Everything built and verified for the V1 release. Built on 2026-07-06/07 on Windows at `D:\_111Quraan`.

---

## 1. Infrastructure

| Item | Detail |
|---|---|
| Database | MySQL 8.0 in Docker container `quraan111_mysql`, host port **3307** (3306 was taken by an unrelated container) |
| Compose file | `docker-compose.yml` at repo root — `docker compose up -d db` |
| Source data | `data/quran.sql` (196 MB) imported: 114 surahs, 6,236 ayahs, 134 editions, 835,624 ayah_edition rows |
| Charset | utf8mb4 throughout |

## 2. Backend — Django 5.2 + DRF (`backend/`)

Python 3.12 venv at `backend/.venv`. MySQL driver is PyMySQL (installed as MySQLdb in `config/__init__.py` — no C compiler needed on Windows). Settings read `.env` from the repo root via python-dotenv.

### Apps

| App | Contents |
|---|---|
| `apps.quran` | **Unmanaged** read-only models over the source tables: `Surah`, `Ayah`, `Edition` (maps camelCase `englishName` column via `db_column`), `AyahEdition`. Read-only in Django Admin. |
| `apps.direct_messages` | Core product: `DirectAddress` (category, display_order 1–111, explanations, command/avoid summaries, daily action, reflection question, difficulty, review status, reviewer fields), `Topic`, `WordNote`, `TafsirNote`, `RelatedDirectAddress`. `PublicManager` exposes only `approved`/`published`. Review-status transition validation + editorial-field gates before approval. |
| `apps.learning` | `Bookmark`, `ActionProgress`, `JournalEntry` (private), `DailyAssignment`, `CourseModule`, `CourseLesson`, `LessonProgress`. |
| `apps.accounts` | `UserProfile` (preferred_language / learning_level / goal), JWT register/login/refresh via SimpleJWT. |
| `apps.content_review` | `ReviewEvent` audit log (written on every admin status change), `SourceReference`. |

### API endpoints (all implemented and tested)

```
GET  /                                  JSON signpost (added after a user hit 404 at root)
GET  /api/health/
GET  /api/surahs/   /api/ayahs/?surah_id=&q=   /api/editions/?language=&type=
GET  /api/direct-addresses/?category=&topic=&q=&bookmarked=&completed=&page=
GET  /api/direct-addresses/{id}/        (404 for non-public items)
GET  /api/topics/                       (with public message counts)
GET  /api/daily-message/                (auth: next incomplete; guest: deterministic daily; ?after= for paging)
POST /api/guided-help/query/            (retrieval-only from approved content + safety note)
POST /api/auth/register|token|token/refresh/
GET/PUT /api/profile/
POST /api/bookmarks/   DELETE /api/bookmarks/{id}/
POST /api/action-progress/   GET /api/progress-summary/
CRUD /api/journal/                      (owner-scoped, auth required)
GET  /api/course/   POST /api/lesson-progress/
```

Search supports references (`33:70`), surah names, topics, and text across approved editorial fields. Translations joined from `ayah_edition` using the `en.sahih` edition (configurable via `DEFAULT_TRANSLATION_IDENTIFIER`).

### Management commands

- `import_quran_source` — verifies source tables/counts, prints import guidance if missing
- `import_direct_addresses <csv>` — resolves rows by surah+ayah number, creates topics, idempotent (update_or_create by ayah), transactional with per-line error reporting
- `create_sample_course` — builds 4 course modules from imported direct addresses

### Admin

- DirectAddress list with filters (status/category/difficulty/topic), inlines for word notes / tafsir notes / related links, bulk actions **Mark pending review / Approve / Publish / Reject** with transition validation, reviewer+timestamp stamping, and ReviewEvent audit records
- Quran source tables read-only; JournalEntry bodies not editable by admins (private user data)

### Tests — 31 passing (`python -m pytest`)

- Unmanaged source tables created in the test DB by raw SQL in `conftest.py` with a 3-surah fixture dataset
- Coverage: health, surahs/editions, public visibility (drafts hidden in list, 404 in detail, excluded from topic counts and guided help), category/topic filters, reference & text search, daily message (guest + empty), bookmarks (auth, dedupe, delete), action progress, completed/bookmarked filters, journal CRUD + ownership isolation, progress summary, guided help (match/fallback/draft-exclusion/empty), importer (create, idempotency, missing-ayah rollback, invalid status), review transition rules, approval field gates

## 3. Frontend — React 19 + TS + Vite 8 + Tailwind 4 (`frontend/`)

- Design tokens (dark emerald/gold) as Tailwind v4 `@theme` variables in `src/styles/globals.css`; Amiri font for Arabic, RTL `.arabic` utility
- `services/api.ts` — typed fetch wrapper with JWT bearer + automatic refresh-token retry; `services/auth.ts` — localStorage session
- TanStack Query for server state; React Router 7 routes: `/`, `/login`, `/register`, `/app` (shell) → dashboard, `messages`, `messages/:id`, `topics`, `course`, `journal`, `guided-help`, `profile`
- Vite dev proxy `/api` → `localhost:8000`; `server.port` honors `PORT` env (auto-port when 5173 is busy)

### Pages/components

Landing (hero + live daily preview + 3 category cards + trust section), AppShell (desktop sidebar / mobile hamburger, search, disclaimer footer), Dashboard (DailyMessageCard + progress summary + Next Message), Direct Messages list (pill filters All/3 categories/Bookmarked/Completed, search, pagination), Detail (tabs Meaning/Action/Words/Tafsir/Related, review badge, bookmark/done/reflection actions), Topics grid, Course (modules, lesson completion), Journal (editor + prompt + private list with edit/delete), Guided Help (chat-style retrieval with result cards, Deep Dive links, safety note), Profile (language/level/goal pills), Login/Register.

`npm run build` passes type-check + build cleanly.

## 4. Verified end-to-end

- Landing/list/detail render real DB Arabic + translation through the proxy (screenshots taken)
- Live API flow: register → JWT → bookmark → mark action done → journal entry → progress summary `{12 total, 1 done, 1 bookmark, 1 entry}` → daily message correctly advanced past the completed ayah
- Guest journal access rejected (401); admin login page reachable
- Seed CSV imported (12 sample messages, note: NOT the final verified 111 list) and sample course created

## 5. Notable decisions & gotchas

- **Port 3307** for MySQL and **auto-port** for Vite — both standard ports were occupied by other local projects (money_manager_db container, expenseTracker dev server)
- PyMySQL over mysqlclient — avoids Windows build toolchain
- `db_constraint=False` on FKs into the source `ayahs` table (external dump, unsigned int PKs)
- Public review statuses: `approved` + `published` (configurable in settings)
- Guided Help is strictly retrieval — no generation, always includes references + scholar-referral safety note
- create-vite scaffolded vanilla-ts despite the react-ts flag; React was added manually
- 2026-07-07: UI copy converted from Roman Urdu to English (English-first explanations); Roman Urdu content preserved in the data model and shown as secondary text

## 6. Local URLs & where credentials live

Backend http://localhost:8000 · Admin http://localhost:8000/admin/ · Frontend http://localhost:5173 (or the port Vite prints).

All credentials and paths: **`docs/CREDENTIALS.local.md`** (gitignored).

---

## 2026-07-07 — Theming, i18n, smarter search, richer UX (user-requested batch of 11 items)

### 1. Theme toggle (dark/light)
- `src/styles/globals.css`: added `[data-theme="light"]` CSS variable overrides for the same token names (`--color-bg`, `--color-card`, etc.), so every component that already used the tokens repaints automatically.
- `src/app/contexts.tsx`: `ThemeContext` reads/writes `localStorage['quraan111_theme']` and sets `document.documentElement.dataset.theme`.
- Toggle button (`ThemeLangToggles` in `AppShell.tsx`) shown in the sidebar (desktop), mobile header, and landing page nav.

### 2. Landing page — benefits, hadith, use-cases
- Added a "Why understanding matters" section quoting Qur'an 38:29 (Sad) and Sahih al-Bukhari 5027 on learning/teaching the Qur'an, styled as a `.hero-card`.
- Added a 6-tile "What you can do here" features grid (3-min daily habit, guidance by life situation, action tracking, private journal, structured course, reviewed content) — makes the value proposition concrete instead of just descriptive copy.

### 3. Dashboard — richer detail
- New `GET /api/journey-stats/` endpoint (`apps/direct_messages/views.py::journey_stats`) returns per-category totals/done counts, overall done/total, and topics count.
- Dashboard now shows: a goal-aware tip line (from profile.goal), a journey progress bar with per-category breakdown links, personal stat tiles (actions/bookmarks/reflections) with icons, a "quick topics" chip row linking into filtered lists, and the 2 most recent journal reflections.

### 4. Login-required popup instead of hard redirect
- `src/app/contexts.tsx`: `LoginPromptContext` + `LoginPromptModal` — a dialog ("Login required" / "This action saves to your personal account... Would you like to log in now?") with **Log in** / **Not now** buttons.
- `useMessageActions`, `DirectMessagesPage`, `CoursePage` all call `askLogin()` instead of `navigate('/login')` directly. Confirming navigates to `/login`; dismissing just closes the modal and stays put.

### 5 & 6. Topics — "why these topics" explainer + missing-subject fix
- Topics page now has a "Why these topics?" panel explaining topics are derived from tags on the curated 111 (not a full Qur'an index), and shows "Currently showing topics from the first N imported messages" so it's honest that only 12/111 are imported.
- Root cause of "0 results" for namaz/parents/wife/marriage/divorce etc.: those exact words weren't in any topic slug/name/explanation text, and the seed data doesn't yet cover every one of those subjects (e.g. no divorce ayah imported yet). Fixed the discoverability half with a synonym layer (see #10) — content coverage will still grow as more of the 111 are imported.

### 7. Multilingual UI (English / Roman Urdu)
- `src/i18n.ts`: string dictionary keyed by UI string id, each with `english`/`roman_urdu` values; `translate(lang, key, vars)` helper.
- `LangContext` in `contexts.tsx` persists to `localStorage['quraan111_lang']`; `t()` used throughout AppShell, Dashboard, Messages list/detail, Topics, Course, Journal, Guided Help, Profile.
- Content language (the actual ayah explanations) follows the same toggle via `pickExplanation(lang, english, romanUrdu)` — falls back to whichever is non-empty.
- Profile page's "Preferred language" buttons are now actionable (item #11): selecting Roman Urdu/English immediately calls `setLang()` in addition to saving the profile field.

### 8 & 9. Visual polish — gradients, patterns, modern sections
- Replaced flat `.glass-card` background with a diagonal gradient + soft shadow; added `.hero-card` (gradient-bordered glow variant) for featured content (daily message, detail page header, landing hadith block).
- Added ambient radial-gradient glows and a subtle repeating 8-point star SVG pattern behind the whole app (`body::before` / `body::after`), themed for both dark and light.
- Added `.ornate-divider` (line—label—line) used to break up landing page sections instead of plain `<h2>`s.

### 10. Guided Help — capability description + synonym-aware retrieval
- Added an inline "What can I ask?" explainer box on the Guided Help page describing what it does and doesn't do (no fatwas, retrieval only, understands everyday words in English/Roman Urdu).
- Backend: new `apps/direct_messages/synonyms.py` maps everyday/Roman-Urdu terms (namaz, salah, parents, wife, divorce, gossip, business, anger, etc.) to the actual topic slugs used in the data, and `expand_terms()` is applied to both the `/api/direct-addresses/?q=` search and `/api/guided-help/query/`. Verified live: "namaz par dhyan nahi lagta" now returns the fasting/taqwa ayah instead of "no exact match found".
- When there's truly no match, the response now includes `suggested_topics` (from `Topic` filtered to public content) and the frontend renders them as clickable chips instead of a dead end.

### Verification
- Backend: 31/31 tests still passing after all changes.
- Frontend: `npm run build` (tsc + vite build) passes clean.
- Live-verified in browser: theme toggle flips `data-theme`, language toggle persists and re-renders all copy, login-prompt modal shows/dismisses/confirms correctly (was a stale-HMR false negative on first check, confirmed working after reload), Topics explainer and sample-size note render, Guided Help synonym query returns a real result end-to-end.

### Files touched
Backend: `apps/direct_messages/{views,urls,synonyms}.py`, `apps/direct_messages/management/commands/import_direct_addresses.py` (topic descriptions).
Frontend: `src/i18n.ts` (new), `src/app/contexts.tsx` (new), `src/app/router.tsx`, `src/styles/globals.css`, `src/components/layout/{AppShell,TopSearch}.tsx`, `src/components/States.tsx`, `src/components/cards/{DailyMessageCard,DirectMessageCard}.tsx`, `src/features/useMessageActions.ts`, `src/pages/*.tsx` (all), `src/types.ts`, `src/services/api.ts`.

---

## 2026-07-07 (later) — Sticky sidebar, light-mode contrast, complete bilingual content

Follow-up fixes after the batch above, based on screenshots showing three concrete bugs.

### 1. Sidebar now stays fixed; only the content column scrolls
Root cause: `AppShell`'s outer wrapper was `min-h-screen` (grows with content), so the whole page — sidebar included — scrolled together.
Fix (`src/components/layout/AppShell.tsx`): on `lg:` breakpoints the outer wrapper is now `lg:h-screen lg:overflow-hidden`, the `<aside>` is `lg:h-screen lg:overflow-y-auto`, and the main column is `lg:h-screen lg:overflow-y-auto` — two independent scroll containers. Verified: at 1400×900, `document.body.scrollHeight` now equals `window.innerHeight` (900px) and scrolling the content column (`scrollTop = 500`) leaves `window.scrollY` at 0.

### 2. Light-mode contrast — borders/backgrounds were invisible
Root cause: most borders/subtle backgrounds used Tailwind's literal `border-white/10`, `bg-white/5`, etc. Those compile to fixed white-based rgba values that vanish against the light theme's cream background — completely different bug class from the CSS-variable-driven card backgrounds, which already adapted correctly.
Fix: added three theme-aware utilities in `globals.css` via Tailwind v4's `@utility`, built on `color-mix(in srgb, var(--color-ink) N%, transparent)` — since `--color-ink` itself flips between light cream (dark theme) and dark green (light theme), the resulting overlay is always visible against the current background:
```css
@utility border-hairline { border-color: color-mix(in srgb, var(--color-ink) 14%, transparent); }
@utility bg-hairline { background-color: color-mix(in srgb, var(--color-ink) 6%, transparent); }
@utility bg-hairline-strong { background-color: color-mix(in srgb, var(--color-ink) 11%, transparent); }
```
Then did a project-wide replace of `border-white/{10,15,20}` → `border-hairline`, `bg-white/5` → `bg-hairline`, `bg-white/10` → `bg-hairline-strong` across all 17 affected files (search bar, filter pills, cards, buttons, forms, login prompt modal, etc.) — `hover:`/`focus:` variants worked automatically since `@utility` classes support all Tailwind modifiers. Verified in light mode: search input border now computes to `rgba(29,43,38,0.14)` (dark, visible) instead of the old invisible white-based value.

### 3. Content language was only half-translated
Root cause: only `simple_explanation` had `_english`/`_roman_urdu` variants in the data model. `command_summary`, `avoid_summary`, `daily_action`, and `reflection_question` had a single field each (holding English text after the earlier English-conversion pass), so switching the language toggle changed all UI *labels* but left this actual ayah guidance in English regardless of the selected language — exactly what the screenshots showed ("Aaj ka amal:" label in Urdu, content still in English).
Fix:
- **Model** (`apps/direct_messages/models.py`): added `command_summary_roman_urdu`, `avoid_summary_roman_urdu`, `daily_action_roman_urdu`, `reflection_question_roman_urdu` (all `blank=True`), migration `0002_directaddress_avoid_summary_roman_urdu_and_more`.
- **Serializers**: both list and detail serializers now expose the Roman Urdu counterparts; list adds `daily_action_roman_urdu` for the card view.
- **Importer**: reads the four new optional CSV columns.
- **Seed data**: restored the original Roman Urdu wording for these fields (from the very first `direct_addresses_seed_sample.csv`, before the English-only pass) into `seed/direct_addresses_seed_english.csv` as the new `_roman_urdu` columns, re-imported (0 created, 12 updated).
- **Guided Help**: `/api/guided-help/query/` now accepts an optional `lang` field in the POST body and returns `daily_action`/`simple_explanation` in the requested language; frontend passes the current UI language automatically.
- **Frontend**: every place rendering these four fields (`DailyMessageCard`, `DirectMessageCard`, `DirectMessageDetailPage`'s Action tab, `JournalPage`'s reflection prompt, `LandingPage`'s preview card) now runs both language variants through `pickExplanation(lang, english, romanUrdu)` instead of hard-coding one field.
- Verified live: toggling to Roman Urdu on a detail page shows Urdu for command/avoid/action/reflection simultaneously with the Urdu tab labels; toggling back to English flips everything back together, no mixed-language remnants.

### Verification
Backend: 31/31 tests pass. Frontend: `npm run build` passes. Live-verified in browser at desktop viewport (1400×900): sidebar/content independent scroll, light-mode border contrast via computed styles, full-language-switch on the detail page in both directions.

---

## 2026-07-07 (later still) — Topics were still English-only in Roman Urdu mode

User flagged that on the Topics page, the intro/explainer text switched language correctly but the topic cards themselves (names like "Accountability", descriptions like "Standing before Allah for our choices...") stayed English regardless of the toggle — because `Topic.name`/`Topic.description` only ever had one language in the database.

### Fix
- **Model** (`apps/direct_messages/models.py`): added `Topic.name_roman_urdu` and `Topic.description_roman_urdu` (both `blank=True`). Migration `0003_topic_description_roman_urdu_topic_name_roman_urdu_and_more`.
- **Importer** (`import_direct_addresses.py`): added `TOPIC_NAMES_ROMAN_URDU` and `TOPIC_DESCRIPTIONS_ROMAN_URDU` dicts with hand-written Roman Urdu for all 32 topics currently in use (e.g. `speech` → "Zubaan", `justice` → "Insaf", `family` → "Khandaan", `worship` → "Ibadat", plus a matching one-line Roman Urdu description for each). Applied on topic creation and backfilled onto existing topics whose Roman Urdu fields were still empty.
- **Serializer**: `TopicSerializer` now exposes `name_roman_urdu` and `description_roman_urdu` alongside the English fields.
- **Guided Help**: the `suggested_topics` fallback (shown when a query has no match) now also returns `name_roman_urdu` per topic.
- **Frontend**: every place that renders a topic name/description now runs it through `pickExplanation(lang, english, romanUrdu)` — `TopicsPage` cards, `DirectMessageCard`'s topic pills, `DashboardPage`'s quick-topics chips, and `GuidedHelpPage`'s suggested-topic chips (both the label and the text it submits when clicked).
- Ran `import_direct_addresses` again to backfill the new Roman Urdu topic fields onto the 32 existing topics (0 created, 12 updated — direct addresses unchanged, topics backfilled in place).

### Verification
Backend: 31/31 tests pass. Frontend: `npm run build` passes. Live-verified in browser: Topics page in Roman Urdu now shows "Jawabdahi" (Accountability), "Karobar" (Business), "Kirdar" (Character) etc. with translated descriptions; message-card topic pills show "Nazm-o-Zabt", "Roza", "Ibadat" instead of "Discipline", "Fasting", "Worship"; switching back to English restores the English names/descriptions everywhere in the same pass.

---

## 2026-07-07 (later still) — Professional footer, verse-led hero, wider layout

User requests: a proper footer with creator credit, feature the Qur'an 38:29 verse as the very first thing on the landing page ("1st ayah") in a more stunning hero treatment, and use more of the screen width generally.

### Footer
New `src/components/layout/Footer.tsx` — brand blurb, three link columns (Explore, Account, Content trust — only real in-app routes, no placeholder/dead links), and a bottom bar with copyright and **"Built with ♥ by Asif Ahsaan"**. Replaces the one-line disclaimer `<footer>` that used to sit at the bottom of the landing page; the compact in-app disclaimer footer in `AppShell` is unchanged (that one's utility chrome, not the marketing footer).

### Verse-led hero
Moved the Qur'an 38:29 ("...that they might reflect upon its verses...") out of the mid-page "why understanding matters" block and into a new full-bleed banner immediately below the top nav — before the headline/CTA — so it's literally the first content a visitor sees. Treatment: full-width gradient backdrop (`from-emerald-deep/15 via-gold/5`) with a soft blurred glow, large centered Arabic (up to `text-5xl` on large screens), translation, and citation, framed by top/bottom hairline borders. The later section keeps only the Bukhari hadith on learning/teaching the Qur'an (no longer duplicates the verse).

### Wider layout
Bumped the landing page's section containers from `max-w-6xl` to `max-w-7xl` (header, hero grid, features, categories, trust) with responsive `md:px-10` gutters, and the in-app `AppShell` content column from `max-w-5xl` to `max-w-6xl` with `xl:px-12`. The verse-hero banner's background is full-bleed (no max-width) with only its text column constrained for readability.

### Verification
Backend: 31/31 tests pass (no backend changes this round). Frontend: `npm run build` passes. Live-verified: verse hero renders directly under the header before the "Understand Allah's call to you" headline; footer text extracted via DOM confirms all columns plus the "Built with ♥ by Asif Ahsaan" credit line; at 1600px viewport, main content sections now measure 1280px (max-w-7xl) versus the previous 1152px (max-w-6xl).

---

## 2026-07-07 (final) — Landing page redesign from provided mockup, fully functional

User supplied a standalone HTML/CSS mockup (`111Quraan_landing_final.html`) and asked for the theme/design to be adopted wholesale, "fully functional" (the mockup's own JS only used `alert()` placeholders for every action).

### Palette
Updated `globals.css` `@theme` tokens and the `[data-theme="light"]` overrides to the mockup's exact hex values (dark bg `#061511`→`#0a211b`, light bg `#f8f3e8`, light gold `#a77819`, etc.), added a `--color-bg-3` token, and matched the mockup's richer body background (four-layer radial + linear gradient recipe, slightly stronger corner-pattern opacity). Added new reusable classes: `.daily-card` (gold/emerald gradient-glow ring for the featured message), and `.chip`/`.chip.active` (theme-aware pill selector using `color-mix`, consistent with the existing `border-hairline` approach).

### Landing page rebuild
Rewrote `src/pages/LandingPage.tsx` to mirror the mockup's section order and visual language exactly: sticky header with anchor nav (Concept/How it works/Topics/Trust), hero (headline + stat tiles + live daily-message card), 5-step journey strip, quote banner (kept only the Bukhari hadith here — the Sad 38:29 ayah from the previous session's "verse hero" wasn't duplicated), problem/concept card, three-calls cards, features six-grid, topic showcase, trust card, final CTA, and the existing `Footer` component (already had the "Asif Ahsaan" credit from a prior session, reused as-is).

Every piece that was a static demo in the mockup is now real:
- **Daily message card**: real `fetchDailyMessage()` data, real Arabic/translation, real 2×2 guidance grid (command/avoid/action/reflection, bilingual via `pickExplanation`), and real **Bookmark**/**Mark Action Done** buttons wired through the existing `useMessageActions` hook — guests get the real login-prompt modal, not an `alert()`.
- **Deep Dive** links to the actual `/app/messages/{id}` detail page (publicly viewable).
- **Topic search demo**: chips (Speech/Parents/Justice/Business/Taqwa/Gheebat/Tawbah, mapped to real topic slugs) trigger a live `fetchDirectMessages({ topic })` query and render one genuine matching ayah with its real daily action — not the mockup's hardcoded 33:70 example.
- **Theme/language toggles**: reused the existing `ThemeLangToggles` component (already fully functional from earlier sessions).

### Functional onboarding modal
New `src/components/OnboardingModal.tsx` replaces the mockup's alert-based modal. Users pick preferred language / learning level / goal; **"Create account & enter"** saves the picks (`services/auth.ts`: `savePendingPreferences`/`consumePendingPreferences`, new `PendingPreferences` type) and navigates to `/register`; picking a language applies it to the UI immediately via `setLang`. Both `RegisterPage.tsx` and `LoginPage.tsx` now call `consumePendingPreferences()` right after a successful auth call and `PUT` them to `/api/profile/` — so a guest's onboarding choices land on their real profile the moment they finish signing up (or log in with an existing account, via the modal's "Already have an account?" link).

### Verification
Backend: 31/31 tests pass. Frontend: `npm run build` passes. Live end-to-end flow verified in the browser: opened the onboarding modal → picked Deep Study / Topic Search / Roman Urdu → registered a new test user → landed on `/app` with the Dashboard already showing the Roman Urdu goal tip for `topic_search` → confirmed via a direct `GET /api/profile/` call that `learning_level: "deep_study"`, `goal: "topic_search"`, `preferred_language: "roman_urdu"` were all genuinely persisted. Topic chip "Business" returned a real result (Al-Ma'idah 5:8, tagged `business|justice|ethics|character`). Light theme computed styles confirm exact palette match (`--color-bg: #f8f3e8`, `--color-gold: #a77819`).
