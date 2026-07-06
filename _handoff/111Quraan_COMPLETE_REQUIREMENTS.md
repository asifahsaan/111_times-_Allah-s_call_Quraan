# 111 Qur’an — Complete Requirement Document

This is a consolidated handoff document for building the V1 app at `D:\_111Quraan`.


---

# MASTER PROMPT FOR FABLE / CODING MODEL

You are building a full-stack production-ready V1 application named:

# 111 Qur’an — Allah ki Pukaar

Build location on Windows:

```text
D:\_111Quraan
```

## 1. Product vision

This is **not** a generic Quran reader. The core product is a focused learning app that helps every user understand the Quranic direct addresses where Allah calls humans/believers directly and gives guidance.

Core user question:

> “Qur’an mein Allah ne mujhe directly pukaar kar kya kaha, aur main aaj us par kaise amal karoon?”

V1 must center around **111 curated direct-address ayahs**. The complete Quran database exists for source text, translations, and metadata, but the app’s main experience is the “111 Direct Messages” journey.

Use the uploaded prototype as visual and interaction reference:

```text
reference/quran_accessible_prototype.html
```

The prototype has these modules: landing page, dashboard, 111 direct messages, topics, course, journal, guided help, and review panel. Rebuild this as a real Django + React app, not as static HTML.

## 2. Required tech stack

Use exactly this core stack:

- Database: **MySQL 8+**
- Backend: **Python Django 5+**
- API: **Django REST Framework**
- Frontend: **React + TypeScript + Vite**
- Styling: **Tailwind CSS** with a clean custom design system
- Auth: Django auth + JWT or session auth; keep implementation simple and documented
- Admin: Django Admin for content review
- Optional but recommended: Docker Compose for MySQL + backend + frontend

Do not use SQLite as the main application database. SQLite can only be mentioned as source/export compatibility.

## 3. Existing database context

The Quran database already has these tables:

- `surahs` — 114 surah metadata
- `ayahs` — 6,236 Arabic ayahs
- `editions` — translations/tafsir/audio editions, around 134 entries
- `ayah_edition` — ayah-by-ayah edition data, around 835k rows
- `juzs` — optional in SQLite/export, 30 juz ranges
- `hizbs` — optional in SQLite/export, 60 hizb ranges

Important: screenshots show `editions.englishName`; README text may say `english_name`. Implement the importer robustly and support the existing column name. If creating normalized Django models, use Python field `english_name` with `db_column='englishName'` when mapping the existing table.

## 4. Required repository structure

Generate this exact high-level structure:

```text
D:\_111Quraan\
  README.md
  .env.example
  .gitignore
  docker-compose.yml
  backend\
    manage.py
    requirements.txt
    config\
    apps\
      quran\
      direct_messages\
      learning\
      accounts\
      content_review\
  frontend\
    package.json
    vite.config.ts
    src\
      app\
      components\
      pages\
      features\
      services\
      styles\
  data\
    .gitkeep
  seed\
    direct_addresses_seed_sample.csv
  docs\
```

## 5. Backend apps and responsibilities

### `apps.quran`
Read-only Quran source data:

- Surah
- Ayah
- Edition
- AyahEdition
- optional Juz/Hizb mapping if present

### `apps.direct_messages`
Core curated 111-message product layer:

- DirectAddress
- Topic
- DirectAddressTopic
- WordNote
- TafsirNote
- RelatedAyah

### `apps.learning`
User behavior:

- Bookmark
- JournalEntry
- ActionProgress
- DailyAssignment
- CourseModule
- LessonProgress

### `apps.accounts`
Minimal user profile:

- language preference: roman_urdu, english, bilingual
- learning level: beginner, intermediate, deep_study

### `apps.content_review`
Editorial/scholar workflow:

- ContentReviewItem
- ReviewStatus enum: draft, pending_review, approved, rejected, published
- Review comments
- Source references

## 6. Non-negotiable product rules

1. **V1 must open on the direct-message journey**, not a generic Quran search page.
2. No generated religious explanations should be published to users unless stored as approved content.
3. Quran Arabic must come from the `ayahs` table, not hard-coded frontend strings.
4. Translations must come from `ayah_edition` / approved translation source.
5. Editorial fields like `simple_explanation`, `command_summary`, `daily_action`, and `tafsir_summary` must have a review status.
6. AI/guided help in V1 must be retrieval-based from approved content only, or mock/static if no LLM key exists.
7. The app must show source references for tafsir/translation summaries when available.
8. Do not add prayer times, donations, social feed, groups, gamified leaderboards, marketplace, or unrelated features in V1.
9. UI must be mobile-first, calm, respectful, accessible, and bilingual-friendly.
10. The build must include seed/import commands and clear README steps.

## 7. V1 screens to build

### Public
- Landing page
- About the 111 concept
- Start journey CTA

### Authenticated / guest-capable app shell
- Dashboard / Daily Direct Message
- 111 Direct Messages list with filters
- Direct Message detail page or drawer
- Topics page
- Course/Journey page
- Reflection Journal
- Guided Help page
- Profile/preferences

### Admin/editor
- Django Admin configured for content review
- Review list screen in frontend can be basic, but Django Admin must be functional

## 8. Direct Message detail data structure

Every direct message detail must show:

- Surah + ayah reference
- Arabic ayah
- selected translation
- category: Ay imaan walo / Ay logo / Ay insaan / other direct address if added later
- simple explanation
- “Allah ka hukam” / command summary
- “Kis se bachna hai” / avoid summary
- “Aaj ka amal” / daily action
- reflection question
- topics/tags
- word notes
- tafsir notes with source
- related ayahs
- bookmark button
- mark action done button
- write reflection button

## 9. API endpoints

Implement these minimum endpoints:

```text
GET    /api/health/
GET    /api/surahs/
GET    /api/ayahs/?surah_id=&page=&q=
GET    /api/editions/?language=&type=
GET    /api/direct-addresses/?category=&topic=&q=&bookmarked=&page=
GET    /api/direct-addresses/{id}/
GET    /api/topics/
GET    /api/daily-message/
POST   /api/bookmarks/
DELETE /api/bookmarks/{direct_address_id}/
POST   /api/action-progress/
GET    /api/journal/
POST   /api/journal/
PUT    /api/journal/{id}/
DELETE /api/journal/{id}/
GET    /api/course/
POST   /api/lesson-progress/
POST   /api/guided-help/query/
```

Admin endpoints can be Django Admin only for V1.

## 10. Frontend expectations

Use React + TypeScript. Avoid overengineering. Use:

- React Router
- TanStack Query or simple API service layer
- Tailwind CSS
- Componentized layout
- Mobile responsive sidebar/top nav
- RTL-safe Arabic display
- Roman Urdu and English content cards
- Dark emerald/gold visual identity inspired by prototype

Key components:

- `AppShell`
- `SidebarNav`
- `TopSearch`
- `DailyMessageCard`
- `DirectMessageCard`
- `DirectMessageDetail`
- `TopicGrid`
- `CourseModuleCard`
- `JournalEditor`
- `GuidedHelpChat`
- `ReviewStatusBadge`
- `ArabicText`

## 11. Seed data

Use `seed/direct_addresses_seed_sample.csv` for development only. It contains sample rows from prototype. Do not claim the full 111 list is complete until a verified CSV is provided.

Create management commands:

```bash
python manage.py import_quran_source
python manage.py import_direct_addresses seed/direct_addresses_seed_sample.csv
python manage.py create_sample_course
```

The seed command must resolve each direct address by `surah_number` and `ayah_number_in_surah` against the `ayahs` table.

## 12. Acceptance criteria

The build is complete when:

- Backend runs on `http://localhost:8000`
- Frontend runs on `http://localhost:5173`
- MySQL connection works via `.env`
- Existing Quran tables can be read
- Sample direct addresses import successfully
- Dashboard shows one daily message from database
- Direct Messages list filters by category/topic/search
- Detail page/drawer loads Arabic + translation + curated fields
- Bookmark/action done/journal persist per user
- Guided Help returns approved matching content only
- Django Admin allows editing/reviewing DirectAddress records
- README explains setup on Windows at `D:\_111Quraan`
- Tests cover core API endpoints and importer

## 13. Build now

Create the full project according to these docs. Keep V1 focused, clean, and working. When unsure, choose the simplest production-friendly implementation that protects religious content accuracy and keeps the “111 direct messages” journey central.


---

# Product Requirements Document — 111 Qur’an V1

## 1. Product name

Working name:

**111 Qur’an — Allah ki Pukaar**

Optional public tagline:

**“Qur’an mein jo pukaar mere liye hai, usay samjho aur zindagi mein lao.”**

## 2. Product thesis

Many people know that Quran contains guidance, but they do not know where to begin. A full Quran app can feel too broad: surahs, pages, translations, tafsir, audio, bookmarks, search, and many menus. This V1 solves one focused problem:

> Help a normal person understand the ayahs where Allah directly addresses believers/humanity/human being, and turn that guidance into simple daily action.

## 3. Core idea

The app centers around Quranic direct-address ayahs such as:

- **Ay imaan walo** — believer-specific training and commands
- **Ay logo** — universal human guidance
- **Ay insaan** — personal wake-up calls

The user should feel: “Qur’an mujh se directly baat kar raha hai.”

## 4. Primary goals

### Product goals

1. Make the 111 direct messages easy to discover.
2. Convert each ayah into a structured learning object.
3. Keep the experience simple, personal, and action-oriented.
4. Allow depth without overwhelming beginners.
5. Protect content quality through review/source workflow.

### User goals

1. Read the Arabic ayah and trusted translation.
2. Understand the message in simple Roman Urdu/English.
3. Know exactly what command or guidance is being given.
4. Know what behavior to avoid.
5. Take one practical daily action.
6. Save reflection and track progress.

## 5. Target users

### Persona A — Busy Muslim adult

- Wants Quran connection but does not know where to start.
- Prefers simple Roman Urdu or bilingual explanations.
- Needs a 3–5 minute daily experience.

### Persona B — Young learner

- Comfortable with modern UI.
- Wants topics like speech, parents, justice, purpose, business ethics.
- Needs short, structured explanations.

### Persona C — Deep learner

- Wants tafsir notes, word meanings, related ayahs, sources.
- Needs confidence that content is reviewed.

### Persona D — Editor/scholar/admin

- Needs tools to review explanations and approve content before public use.

## 6. V1 scope

V1 includes:

1. Landing page with 111 concept.
2. Onboarding/preferences.
3. Daily Direct Message dashboard.
4. 111 Direct Messages list with filters.
5. Direct Message detail with deep-dive tabs.
6. Topics page.
7. Simple course/journey structure.
8. Reflection journal.
9. Guided Help based on approved content.
10. Admin/editor review workflow.
11. Backend APIs.
12. MySQL integration with existing Quran data.
13. Import/seed commands.

V1 does **not** include:

- Full generic Quran reader as main experience.
- Prayer times.
- Social feed or community comments.
- Donations/sponsor module.
- Audio streaming as primary feature.
- Complex fatwa/Q&A.
- Public unreviewed AI answers.
- Mobile native app.
- Multi-scholar advanced debate mode.

## 7. Core user journey

### Journey: first-time user

1. User lands on home page.
2. Sees clear promise: “Allah ki 111 direct pukaar ko samjhein.”
3. Clicks Start Journey.
4. Selects language: Roman Urdu / English / bilingual.
5. Selects level: beginner / deep study.
6. Opens Dashboard.
7. Sees Today’s Direct Message.
8. Reads Arabic + translation + simple message.
9. Clicks Deep Dive.
10. Sees command, avoid, action, reflection, words, tafsir notes.
11. Marks “Action Done.”
12. Writes journal reflection.
13. Continues the 111-message journey.

### Journey: topic-based user

1. User searches “speech” or “parents” or “business.”
2. App shows relevant direct messages.
3. User opens details.
4. User saves bookmark or reflection.

### Journey: admin/editor

1. Admin opens Django Admin.
2. Adds/updates DirectAddress editorial content.
3. Adds sources and tafsir notes.
4. Marks item pending review.
5. Reviewer approves.
6. Item becomes publishable.

## 8. Key features

### 8.1 Landing page

Purpose: explain the concept quickly.

Required sections:

- Hero: “Qur’an ki direct pukaar — 111 messages.”
- Short explanation of three categories.
- Why this matters.
- Preview card for Today’s Direct Message.
- CTA: Start Journey.
- Content safety note: reviewed explanations.

Acceptance criteria:

- User understands app purpose in under 10 seconds.
- CTA visible above fold.
- Mobile responsive.

### 8.2 Onboarding/preferences

Fields:

- Preferred language: Roman Urdu, English, bilingual.
- Learning level: beginner, intermediate, deep study.
- Goal: daily action, topic search, complete 111 journey.

Acceptance criteria:

- Preferences save to profile or local guest profile.
- App adapts default explanation language.

### 8.3 Dashboard / Daily Direct Message

Dashboard must show:

- One featured direct message.
- Arabic ayah.
- Translation.
- Category badge.
- Simple explanation.
- Daily action.
- Reflection question.
- Buttons: Deep Dive, Bookmark, Mark Action Done.
- Progress summary: actions done, bookmarks, journey completion.

Daily selection logic V1:

- If user has not seen any message, show first approved direct message by display order.
- Otherwise show next incomplete approved direct message.
- Add “New sample / Next message” button for testing.

### 8.4 111 Direct Messages list

Filters:

- All
- Ay imaan walo
- Ay logo
- Ay insaan
- Topic
- Bookmarked
- Completed

Search:

- Reference search: `2:183`, `Al-Baqarah`
- Topic search: `taqwa`, `speech`, `justice`
- Text search over approved summaries

Card content:

- Reference
- Category
- Arabic preview
- Simple explanation preview
- Topics
- Bookmark
- Deep Dive

### 8.5 Direct Message detail

Required tabs/sections:

1. Meaning
   - Arabic
   - Translation
   - Simple explanation
2. Guidance
   - Allah ka hukam / command summary
   - Kis se bachna hai / avoid summary
   - Aaj ka amal / practical action
   - Reflection question
3. Words
   - important Arabic word
   - transliteration optional
   - simple meaning
   - note
4. Tafsir notes
   - reviewed short tafsir note
   - source reference
   - reviewer status
5. Related
   - related direct messages
   - same topic ayahs
6. Actions
   - bookmark
   - mark action done
   - write reflection

Acceptance criteria:

- Arabic text is RTL and readable.
- Explanation is short first, deeper notes optional.
- No unapproved tafsir content shown publicly.

### 8.6 Topics

V1 topics:

- Taqwa
- Speech
- Justice
- Family
- Worship
- Accountability
- Community
- Business ethics
- Tawbah
- Character

Each topic page shows:

- Topic description.
- Related direct messages.
- Suggested daily action.

### 8.7 Course / Journey

Purpose: make 111 messages feel like a structured path.

Suggested modules:

1. The Direct Call — what “Ay…” means.
2. Ay Logo — universal calls.
3. Ay Insaan — personal wake-up calls.
4. Ay Imaan Walo — believer training.
5. Social purification — speech, suspicion, mockery, rumors.
6. Worship and taqwa.
7. Justice and responsibility.
8. Daily transformation plan.

V1 can use simple modules and lesson progress. It does not need video lessons.

### 8.8 Reflection Journal

User can:

- Select direct message.
- Write reflection.
- Save private note.
- View note history.
- Edit/delete note.

Prompt examples:

- “Is ayah mein Allah mujhe kya change karne ko keh raha hai?”
- “Aaj main is par kya amal karunga?”
- “Meri life mein is ayah ka sab se direct application kya hai?”

### 8.9 Guided Help

V1 version:

- Search/retrieval assistant based on approved direct messages.
- User asks: “speech control chahiye” or “parents ke bare mein.”
- System returns matching direct messages and approved summaries.

Rules:

- No fatwa.
- No invented tafsir.
- No answer without references.
- If unclear or complex, say: “Is maslay ke liye scholar se poochna behtar hai.”

### 8.10 Admin/editor review

Content statuses:

- draft
- pending_review
- approved
- published
- rejected

Admin must be able to edit:

- direct address category
- display order
- topics
- simple explanation
- command summary
- avoid summary
- daily action
- reflection question
- word notes
- tafsir notes
- source references
- review status

Public API should only return published/approved items.

## 9. Content model for each direct message

Each of the 111 direct messages should eventually have:

| Field | Required | Notes |
|---|---:|---|
| Ayah reference | Yes | Surah + ayah number |
| Category | Yes | Ay imaan walo / Ay logo / Ay insaan |
| Arabic from DB | Yes | Never manually edited in curated table |
| Translation | Yes | From edition table or approved manual translation |
| Simple explanation | Yes | Roman Urdu/English/bilingual |
| Command summary | Yes | One clear instruction |
| Avoid summary | Yes | One clear warning/prohibition if applicable |
| Daily action | Yes | Practical, small, measurable |
| Reflection question | Yes | Personal transformation prompt |
| Topics | Yes | 1–5 tags |
| Tafsir note | Recommended | Reviewed summary with source |
| Word notes | Optional V1 | Can be added over time |
| Related ayahs | Optional V1 | Improves depth |
| Review status | Yes | Must be approved/published for public |

## 10. Success metrics

V1 product metrics:

- User starts journey.
- User opens direct message detail.
- User marks action done.
- User writes reflection.
- User returns next day/week.
- User completes first 7 messages.

Admin metrics:

- Number of direct messages approved.
- Number of messages with tafsir source.
- Number of content items pending review.

## 11. Definition of Done

V1 is done when:

- App runs locally with MySQL, Django, React.
- Quran source tables are accessible.
- At least sample direct messages can be imported.
- Admin can curate and approve content.
- User can browse, filter, search, bookmark, mark done, and journal.
- Dashboard focuses on one daily direct message.
- Guided Help does retrieval only from approved content.
- README has clear Windows setup instructions.
- Tests pass for core API behavior.


---

# Solution Architecture — 111 Qur’an V1

## 1. High-level architecture

```text
React + TypeScript + Vite Frontend
        |
        | HTTPS/JSON REST API
        v
Django 5 + Django REST Framework Backend
        |
        | ORM / MySQL connector
        v
MySQL 8 Quran + Product Database
```

The architecture separates source Quran data from curated product content.

- Source Quran tables stay as canonical read-only data.
- Product tables add the 111 direct-address learning layer.
- User tables store bookmarks, progress, and journal entries.
- Review tables protect religious explanation quality.

## 2. Backend architecture

### Django apps

```text
backend/apps/quran
backend/apps/direct_messages
backend/apps/learning
backend/apps/accounts
backend/apps/content_review
```

### `quran` app

Purpose: map and expose existing Quran source data.

Models:

- `Surah`
- `Ayah`
- `Edition`
- `AyahEdition`
- `Juz` optional
- `Hizb` optional

These tables should be treated as source data. Do not allow normal users to edit them.

### `direct_messages` app

Purpose: product’s core domain.

Models:

- `DirectAddress`
- `Topic`
- `DirectAddressTopic`
- `WordNote`
- `TafsirNote`
- `RelatedDirectAddress`

### `learning` app

Purpose: user progress.

Models:

- `Bookmark`
- `ActionProgress`
- `JournalEntry`
- `DailyAssignment`
- `CourseModule`
- `CourseLesson`
- `LessonProgress`

### `accounts` app

Purpose: user profile/preferences.

Models:

- `UserProfile`

Fields:

- user FK
- preferred_language
- learning_level
- goal

### `content_review` app

Purpose: review workflow.

Models:

- `ReviewEvent`
- `SourceReference`

In V1, review fields can also live directly on `DirectAddress`, `TafsirNote`, and `WordNote` if simpler. But keep source/review status explicit.

## 3. Database strategy

### Existing Quran DB

The existing database appears to contain:

- `surahs`
- `ayahs`
- `editions`
- `ayah_edition`
- `hizbs`
- `juzs`

Recommended approach:

1. Keep existing tables in MySQL.
2. Create Django models with `managed = False` for existing tables if the dump already creates schema.
3. Create new managed Django tables for product layer.
4. Add indexes for product-layer lookup.

Alternative approach:

- Normalize/import the Quran data into Django-managed tables. This is cleaner long-term, but slower to implement. V1 should prefer mapping existing tables unless schema is inconsistent.

## 4. Environment configuration

Use `.env`:

```env
DJANGO_SECRET_KEY=change-me
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
MYSQL_DATABASE=quran
MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
CORS_ALLOWED_ORIGINS=http://localhost:5173
JWT_ACCESS_MINUTES=60
```

## 5. API architecture

Use REST endpoints under:

```text
/api/
```

Use serializers with nested read-only data where useful:

- `DirectAddressListSerializer`
- `DirectAddressDetailSerializer`
- `TopicSerializer`
- `JournalEntrySerializer`
- `ProgressSerializer`

Use pagination for list endpoints.

## 6. Frontend architecture

```text
frontend/src
  app/
    router.tsx
    providers.tsx
  components/
    layout/
    cards/
    forms/
    quran/
  features/
    directMessages/
    topics/
    journal/
    guidedHelp/
    course/
  pages/
    LandingPage.tsx
    DashboardPage.tsx
    DirectMessagesPage.tsx
    DirectMessageDetailPage.tsx
    TopicsPage.tsx
    CoursePage.tsx
    JournalPage.tsx
    GuidedHelpPage.tsx
  services/
    api.ts
    auth.ts
  styles/
    globals.css
```

## 7. Frontend state

Use simple state:

- Server data: TanStack Query preferred.
- Auth token: localStorage or httpOnly cookie; choose one and document.
- UI state: React component state.
- Language preference: profile API + fallback localStorage.

## 8. Styling architecture

Use Tailwind CSS with a design token layer:

```css
--bg: #071713;
--card: #102c25;
--soft: #173a32;
--text: #f5f1e8;
--muted: #b7c9bd;
--gold: #e6bd6b;
--emerald: #5ee0a7;
```

Arabic text:

- Use larger font size.
- `dir="rtl"`.
- Avoid truncating important Quran text without an obvious “read more”.

## 9. Authentication approach

V1 options:

### Recommended

- Allow guest browsing of public direct messages.
- Require login for bookmarks, journal, and progress.
- Implement simple email/password using Django auth + JWT.

### Simpler dev mode

- Create a default dev user.
- Frontend can use mock/guest mode for local demo.

Production should require real auth for private journal data.

## 10. Guided Help architecture

V1 should not be open-ended religious AI.

Implement as retrieval:

1. Accept user query.
2. Search approved DirectAddress fields and topics.
3. Return matching ayahs and approved summaries.
4. Include references.
5. If no match, suggest browsing topics.

Optional future LLM/RAG:

- Use only approved content chunks.
- Require citations.
- Log queries.
- Do not answer fatwa questions.
- Show safety fallback.

## 11. Import pipeline

### Source Quran import

If MySQL dump is already imported externally, Django only maps tables.

If app needs to import:

```bash
mysql -u root -p quran < data/quran.sql
```

### Direct address import

CSV columns:

```text
surah_number,ayah_number_in_surah,category,display_order,language,simple_explanation,command_summary,avoid_summary,daily_action,reflection_question,topics,status
```

Management command:

```bash
python manage.py import_direct_addresses seed/direct_addresses_seed_sample.csv
```

Importer behavior:

- Find Surah by `number`.
- Find Ayah by `surah_id` and `number_in_surah`.
- Create/update DirectAddress.
- Create topics if missing.
- Default status should be `draft` or `approved_dev_sample`, not public `published` unless explicitly set.

## 12. Security architecture

- Use environment variables for secrets.
- Enable CORS only for frontend origin.
- Protect journal/progress endpoints.
- Validate user owns journal entries.
- Public endpoints return only approved/published content.
- Admin access limited to staff users.
- Do not expose raw SQL errors.

## 13. Performance architecture

Indexes:

- `ayahs.surah_id`
- `ayahs.number_in_surah`
- `ayahs.page`
- `ayah_edition.ayah_id`
- `ayah_edition.edition_id`
- `direct_address.ayah_id`
- `direct_address.category`
- `direct_address.status`
- `direct_address.display_order`
- M2M topic indexes
- `bookmark.user_id + direct_address_id`
- `journal.user_id + created_at`

Use `select_related('ayah', 'ayah__surah')` and `prefetch_related('topics')` for DirectAddress APIs.

## 14. Deployment architecture — future

V1 local development only is acceptable, but structure should support:

- Nginx
- Gunicorn/Uvicorn
- MySQL managed database
- Static files served via CDN/object storage
- Frontend built as static assets

## 15. Architecture decision records

### ADR-001: Keep Quran source data separate from product content

Reason: Quran text and translations are canonical/source data; explanations and daily actions are editorial content requiring review.

### ADR-002: V1 is REST, not GraphQL

Reason: faster implementation, easier for Django REST Framework, enough for V1.

### ADR-003: Guided Help is retrieval-only in V1

Reason: protects accuracy and avoids unreviewed religious claims.

### ADR-004: MySQL is primary DB

Reason: user requested MySQL and source dump is MySQL.


---

# Database and API Specification — 111 Qur’an V1

## 1. Existing source tables

### `surahs`

Purpose: metadata for 114 surahs.

Expected columns:

| Column | Type | Notes |
|---|---|---|
| id | int | source PK, often same as surah number |
| number | int | surah number |
| name_ar | varchar | Arabic name |
| name_en | varchar | transliterated name |
| name_en_translation | varchar | English meaning |
| type | varchar | Meccan / Medinan |
| created_at | datetime | source timestamp |
| updated_at | datetime | source timestamp |

### `ayahs`

Purpose: original Arabic ayah text.

Expected columns:

| Column | Type | Notes |
|---|---|---|
| id | int | global ayah id 1–6236 |
| number | int | global ayah number |
| text | text | Arabic text |
| number_in_surah | int | ayah number inside surah |
| page | int | mushaf page |
| surah_id | int | FK to surahs |
| hizb_id | int | optional FK |
| juz_id | int | optional FK |
| sajda | bool/int | prostration marker |
| created_at | datetime | source timestamp |
| updated_at | datetime | source timestamp |

### `editions`

Expected columns based on screenshots/README:

| Column | Notes |
|---|---|
| id | edition id |
| identifier | e.g. `en.sahih` |
| language | e.g. `en`, `ur`, `ar` |
| name | native name |
| englishName or english_name | edition name in English |
| format | text/audio |
| type | quran/translation/tafsir/audio |
| created_at | timestamp |
| updated_at | timestamp |

Implementation note:

```python
english_name = models.CharField(db_column="englishName", max_length=255, blank=True, null=True)
```

If actual DB uses `english_name`, adjust migration/model accordingly.

### `ayah_edition`

Purpose: ayah-level translation/tafsir/audio entries.

Expected columns:

| Column | Notes |
|---|---|
| id | PK |
| ayah_id | FK to ayah |
| edition_id | FK to edition |
| data | text content |
| is_audio | bool/int |
| created_at | timestamp nullable |
| updated_at | timestamp nullable |

## 2. New product tables

### `direct_messages_directaddress`

Core table for the 111 curated messages.

| Field | Type | Required | Notes |
|---|---|---:|---|
| id | bigint PK | Yes | product id |
| ayah_id | FK Ayah | Yes | source ayah |
| category | enum | Yes | `ay_imaan_walo`, `ay_logo`, `ay_insaan`, `other` |
| display_title | varchar | No | e.g. “Speak straight truth” |
| display_order | int | Yes | 1–111 order |
| phrase_ar | varchar | No | direct address phrase |
| phrase_roman | varchar | No | “Ay imaan walo” |
| simple_explanation_roman_urdu | text | Yes | beginner explanation |
| simple_explanation_english | text | No | bilingual support |
| command_summary | text | Yes | what to do |
| avoid_summary | text | No | what to avoid |
| daily_action | text | Yes | practical action |
| reflection_question | text | Yes | journal prompt |
| difficulty | enum | Yes | beginner/intermediate/deep |
| status | enum | Yes | draft/pending_review/approved/published/rejected |
| source_notes | text | No | editorial notes |
| reviewed_by_id | FK User | No | reviewer |
| reviewed_at | datetime | No | review date |
| created_at | datetime | Yes | auto |
| updated_at | datetime | Yes | auto |

Constraints:

- Unique `ayah_id` for V1 direct-address table.
- Unique `display_order` when status not rejected may be enforced in app logic.
- Public API returns only status in `approved` or `published`.

### `direct_messages_topic`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| slug | varchar unique | e.g. `speech` |
| name | varchar | e.g. `Speech` |
| description | text | |
| display_order | int | |
| created_at | datetime | |

### `direct_messages_directaddress_topics`

Many-to-many linking DirectAddress and Topic.

### `direct_messages_wordnote`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| direct_address_id | FK | |
| arabic_word | varchar | |
| transliteration | varchar | optional |
| simple_meaning | varchar | |
| note | text | |
| display_order | int | |
| source_reference | text | optional |
| status | enum | draft/approved/published |

### `direct_messages_tafsirnote`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| direct_address_id | FK | |
| title | varchar | |
| summary | text | reviewed tafsir summary |
| source_name | varchar | e.g. Ibn Kathir, Sa’di |
| source_reference | text | volume/page/link if available |
| language | varchar | roman_urdu/en |
| status | enum | draft/pending_review/approved/published |
| reviewed_by_id | FK User | optional |
| reviewed_at | datetime | optional |

### `direct_messages_relateddirectaddress`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| from_direct_address_id | FK | |
| to_direct_address_id | FK | |
| relation_type | varchar | same_topic, continuation, contrast |
| note | text | optional |

## 3. Learning tables

### `learning_bookmark`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| user_id | FK | |
| direct_address_id | FK | |
| created_at | datetime | |

Constraint: unique `(user_id, direct_address_id)`.

### `learning_actionprogress`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| user_id | FK | |
| direct_address_id | FK | |
| status | enum | not_started, done |
| completed_at | datetime | nullable |
| created_at | datetime | |

### `learning_journalentry`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| user_id | FK | |
| direct_address_id | FK | |
| prompt | text | copied reflection prompt |
| body | text | private user note |
| created_at | datetime | |
| updated_at | datetime | |

## 4. Account table

### `accounts_userprofile`

| Field | Type | Notes |
|---|---|---|
| id | PK | |
| user_id | OneToOne | Django User |
| preferred_language | enum | roman_urdu/en/bilingual |
| learning_level | enum | beginner/intermediate/deep_study |
| goal | enum | daily_action/topic_search/complete_111 |
| created_at | datetime | |
| updated_at | datetime | |

## 5. API response shapes

### `GET /api/direct-addresses/`

Query params:

| Param | Example | Notes |
|---|---|---|
| category | `ay_imaan_walo` | optional |
| topic | `speech` | optional topic slug |
| q | `taqwa` | search |
| bookmarked | `true` | requires auth |
| completed | `true` | requires auth |
| page | `1` | pagination |

Response:

```json
{
  "count": 111,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 3,
      "reference": "Al-Ahzab 33:70",
      "surah": {"number": 33, "name_en": "Al-Ahzab", "name_ar": "الأحزاب"},
      "ayah_number_in_surah": 70,
      "category": "ay_imaan_walo",
      "category_label": "Ay imaan walo",
      "arabic": "...",
      "translation": "...",
      "simple_explanation": "...",
      "daily_action": "...",
      "topics": [{"slug":"speech","name":"Speech"}],
      "is_bookmarked": false,
      "is_done": false
    }
  ]
}
```

### `GET /api/direct-addresses/{id}/`

Response:

```json
{
  "id": 3,
  "reference": "Al-Ahzab 33:70",
  "arabic": "...",
  "translation": {
    "edition_identifier": "en.sahih",
    "text": "..."
  },
  "category": "ay_imaan_walo",
  "simple_explanation_roman_urdu": "...",
  "simple_explanation_english": "...",
  "command_summary": "...",
  "avoid_summary": "...",
  "daily_action": "...",
  "reflection_question": "...",
  "topics": [],
  "word_notes": [],
  "tafsir_notes": [],
  "related": [],
  "review_status": "published",
  "is_bookmarked": false,
  "is_done": false
}
```

### `GET /api/daily-message/`

Returns one DirectAddress detail object.

Logic:

- Authenticated: next incomplete item by display order.
- Guest: first published item or deterministic daily item.

### `POST /api/bookmarks/`

Request:

```json
{"direct_address_id": 3}
```

Response:

```json
{"ok": true, "is_bookmarked": true}
```

### `DELETE /api/bookmarks/{direct_address_id}/`

Response:

```json
{"ok": true, "is_bookmarked": false}
```

### `POST /api/action-progress/`

Request:

```json
{"direct_address_id": 3, "status": "done"}
```

Response:

```json
{"ok": true, "status": "done", "completed_at": "2026-01-01T10:00:00Z"}
```

### `GET /api/journal/`

Query params:

- `direct_address_id` optional

Response:

```json
[
  {
    "id": 1,
    "direct_address_id": 3,
    "reference": "Al-Ahzab 33:70",
    "prompt": "Kya meri zubaan logon ko safe feel karwati hai?",
    "body": "Aaj main...",
    "created_at": "...",
    "updated_at": "..."
  }
]
```

### `POST /api/guided-help/query/`

Request:

```json
{"query": "mujhe speech control chahiye"}
```

Response:

```json
{
  "answer_type": "retrieval",
  "message": "Speech ke liye yeh direct message relevant hai.",
  "results": [
    {
      "direct_address_id": 3,
      "reference": "Al-Ahzab 33:70",
      "simple_explanation": "...",
      "daily_action": "..."
    }
  ],
  "safety_note": "Complex religious rulings ke liye qualified scholar se poochna behtar hai."
}
```

## 6. Suggested Django model snippets

### DirectAddress category enum

```python
class DirectAddressCategory(models.TextChoices):
    AY_IMAAN_WALO = "ay_imaan_walo", "Ay imaan walo"
    AY_LOGO = "ay_logo", "Ay logo"
    AY_INSAAN = "ay_insaan", "Ay insaan"
    OTHER = "other", "Other"
```

### Review status enum

```python
class ReviewStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PENDING_REVIEW = "pending_review", "Pending Review"
    APPROVED = "approved", "Approved"
    PUBLISHED = "published", "Published"
    REJECTED = "rejected", "Rejected"
```

## 7. Search behavior

List endpoint search should match:

- surah English name
- reference string
- category label
- topic slug/name
- simple explanation
- command summary
- daily action

Do not search private journal entries in public search.

## 8. Public/private access

Public:

- Landing
- Direct message list/detail for published items
- Topics
- Guided help for published content

Authenticated:

- Bookmarks
- Action progress
- Journal
- Profile

Staff/admin:

- Draft/pending content
- Review status management
- Source review fields

## 9. Data quality validation

On saving DirectAddress:

- `ayah` is required.
- `category` is required.
- `display_order` is required.
- `simple_explanation_roman_urdu` is required before approval.
- `command_summary` is required before approval.
- `daily_action` is required before approval.
- `reflection_question` is required before approval.
- Public status cannot be `published` without reviewer/date unless dev override is enabled.

## 10. Import CSV template

```csv
surah_number,ayah_number_in_surah,category,display_order,phrase_roman,simple_explanation_roman_urdu,simple_explanation_english,command_summary,avoid_summary,daily_action,reflection_question,topics,status
33,70,ay_imaan_walo,1,Ay imaan walo,"Iman zubaan mein bhi nazar aata hai.","Faith appears in speech too.","Seedhi aur sachchi baat karo.","Jhoot aur half-truth se bacho.","Aaj ek conversation mein clear sach bolen.","Kya meri zubaan amanat hai?","speech|truth|taqwa",approved
```


---

# UI/UX Specification — 111 Qur’an V1

## 1. Design principle

The app should feel:

- calm
- respectful
- modern
- focused
- non-overwhelming
- personal
- action-oriented

It should not feel like a dense database browser. The database is powerful, but the user experience should be simple.

## 2. Design inspiration

Use the provided HTML prototype as the main visual reference. Key design language:

- deep emerald/dark background
- gold accents
- glass cards
- large Arabic text
- friendly Roman Urdu explanations
- clear “daily action” blocks
- sidebar app shell
- detail drawer/deep dive tabs

## 3. Brand system

### Colors

```css
--bg: #071713;
--bg-2: #0b221d;
--card: #102c25;
--card-soft: rgba(255,255,255,0.055);
--soft: #173a32;
--text: #f5f1e8;
--muted: #b7c9bd;
--gold: #e6bd6b;
--gold-soft: #fff0bf;
--emerald: #5ee0a7;
--emerald-2: #19a875;
--danger: #ff8c72;
```

### Typography

- UI font: Inter/system sans-serif.
- Arabic font: use a readable Arabic font. Fallback: `Times New Roman`, but prefer `Amiri`, `Scheherazade New`, or system Arabic font if available.
- Arabic display: larger, RTL, generous line-height.

### Tone of copy

- Roman Urdu: simple, respectful, not overly academic.
- English: clear and direct.
- Avoid heavy jargon on beginner screens.
- Use “Deep Dive” for optional depth.

## 4. App navigation

Primary navigation:

1. Dashboard
2. 111 Direct Messages
3. Topics
4. Course
5. Journal
6. Guided Help
7. Review Panel (staff only)

On mobile:

- Use bottom nav or collapsible top nav.
- Keep Dashboard and Direct Messages easily accessible.

## 5. Landing page

### Hero section

Content:

- Badge: “111 Direct Messages from Qur’an”
- Headline: “Allah ki pukaar ko samjhein — simple, structured, actionable.”
- Subtext: Explain direct address concept in 2–3 lines.
- CTA: “Start Journey”
- Secondary CTA: “Explore 111 Messages”

Visual:

- Right side phone/card preview showing Today’s Direct Message.
- Stats: 111 total, categories, daily action, review workflow.

### Concept section

Explain:

- Ay imaan walo
- Ay logo
- Ay insaan

Each with one card.

### Trust section

Explain:

- Quran text from database.
- Explanations reviewed.
- Tafsir notes source-linked.
- No fatwa/unsupported AI.

## 6. Dashboard screen

### Layout

Top:

- Search bar
- Profile/preferences

Main:

- Large Daily Direct Message card
- Progress panel
- Recently explored cards

### Daily Direct Message card

Required visual hierarchy:

1. Category badge
2. Reference
3. Arabic ayah
4. Translation
5. Simple explanation
6. Aaj ka amal block
7. Reflection question
8. Buttons

Buttons:

- Deep Dive
- Bookmark
- Mark Action Done
- Next Message

## 7. 111 Direct Messages screen

### Filters

Use pill filters:

- All
- Ay imaan walo
- Ay logo
- Ay insaan
- Bookmarked
- Completed

### Search

Placeholder:

```text
Search: taqwa, parents, speech, justice, 33:70...
```

### Cards

Card fields:

- Reference
- Category badge
- Arabic preview max 2–3 lines
- Simple explanation preview
- Topics
- Bookmark icon
- Deep Dive button

Card click opens detail page/drawer.

## 8. Detail screen / drawer

Preferred desktop: right-side drawer.

Preferred mobile: full page.

Tabs:

- Meaning
- Action
- Words
- Tafsir Notes
- Related

### Meaning tab

- Arabic full ayah
- Translation
- Simple explanation

### Action tab

Use four cards:

- Allah ka hukam
- Kis se bachna hai
- Aaj ka amal
- Reflection question

### Words tab

Word table/card:

| Arabic | Transliteration | Meaning | Note |

### Tafsir tab

- Short reviewed note.
- Source name/reference.
- Review badge.

### Related tab

- Related direct messages.
- Same topic.

## 9. Topics screen

Topic cards:

- Topic name
- Short description
- Count of direct messages

On click:

- Show related direct-message cards.

V1 topics:

- Taqwa
- Speech
- Justice
- Family
- Worship
- Accountability
- Community
- Business Ethics
- Tawbah
- Character

## 10. Course screen

Purpose: make the 111 journey feel structured.

Module card fields:

- Module title
- Short description
- Number of lessons/direct messages
- Progress indicator

User can mark lessons complete.

V1 course is simple. No need video player.

## 11. Journal screen

Layout:

- Left: editor
- Right: saved notes list

Editor fields:

- Direct message selector
- Reflection prompt
- Note body
- Save button

Saved note card:

- Reference
- Date
- First 2–3 lines
- Edit/delete actions

Privacy note:

```text
Your journal is private to your account.
```

## 12. Guided Help screen

Chat-like interface, but answers are retrieval results.

User input examples:

- “mujhe zubaan control karni hai”
- “parents ke bare mein ayat”
- “business mein insaf”
- “gheebat se bachna hai”

Assistant response structure:

1. One short empathetic line.
2. Relevant direct message reference.
3. Approved summary.
4. Aaj ka amal.
5. Button: Open Deep Dive.
6. Safety note if needed.

## 13. Admin/review UI

Django Admin is required. Frontend review panel can be basic.

Admin list columns:

- Reference
- Category
- Topics
- Status
- Reviewed by
- Updated at

Admin filters:

- Status
- Category
- Topic
- Reviewer

Admin actions:

- Mark pending review
- Approve
- Publish
- Reject

## 14. Accessibility requirements

- Minimum text contrast must be readable.
- Keyboard navigation for buttons/forms.
- Arabic text uses `lang="ar"` and `dir="rtl"`.
- Buttons have clear labels.
- Do not rely on color only for status.
- Mobile tap targets at least 44px.

## 15. Empty states

### No direct messages found

```text
Is filter mein abhi koi direct message nahi mila. Search ya filter change karein.
```

### No journal notes

```text
Aapki pehli reflection yahan save hogi.
```

### Guided Help no match

```text
Mujhe approved content mein exact match nahi mila. Aap Topics page se explore kar sakte hain.
```

## 16. Loading/error states

Loading:

- Use skeleton cards.

Error:

```text
Data load nahi ho saka. Please refresh karein.
```

Never show raw stack traces to users.

## 17. UX copy examples

### Daily action block

```text
Aaj ka amal: Aaj ek conversation mein intentionally clear aur honest baat karein.
```

### Reflection question

```text
Kya meri zubaan logon ko safe feel karwati hai?
```

### Review badge

```text
Reviewed content
```

### Unreviewed content in admin only

```text
Draft — public users ko visible nahi.
```


---

# Content and Scholar Review Rules — 111 Qur’an V1

## 1. Why this file exists

This app deals with Quranic guidance. The engineering system must protect religious accuracy, source integrity, and user trust. The app should make guidance accessible, but it should not casually invent explanations.

## 2. Core rule

**Quran Arabic text, translations, tafsir summaries, and action guidance must be source-grounded and reviewed before publication.**

## 3. Content types

### Source content

Examples:

- Arabic ayah text
- Surah metadata
- Quran translation from edition table
- Tafsir data from source editions, if included

Rules:

- Do not manually change Arabic source text in the app.
- Do not edit source translation unless licensing/source policy permits.
- Store source identifiers.

### Editorial content

Examples:

- Simple explanation
- Command summary
- Avoid summary
- Daily action
- Reflection question
- Topic tagging
- Tafsir summary
- Word notes

Rules:

- Must have status.
- Must have reviewer before public release.
- Should have source references where applicable.
- Must be phrased humbly and accurately.

### User content

Examples:

- Journal entries
- Personal notes

Rules:

- Private by default.
- Never used as public content without explicit permission.

## 4. Review statuses

| Status | Public visible? | Meaning |
|---|---:|---|
| draft | No | Work in progress |
| pending_review | No | Ready for scholar/editor review |
| approved | Yes/optional | Reviewed, can be shown in non-public/test or public depending policy |
| published | Yes | Publicly available |
| rejected | No | Not acceptable |

Recommended public rule:

```text
Public API returns only approved or published content.
Production public release should prefer published only.
```

## 5. Required fields before approval

A DirectAddress cannot be approved unless it has:

- Ayah reference linked to source ayah.
- Category.
- Simple explanation.
- Command summary.
- Daily action.
- Reflection question.
- At least one topic.
- Reviewer name/user.
- Review timestamp.

A TafsirNote cannot be approved unless it has:

- Source name.
- Summary.
- Reviewer.
- Review timestamp.

## 6. Translation and licensing

Before production, verify each translation/tafsir edition’s license/permission.

Engineering rule:

- Store translation edition identifier.
- Do not mix unattributed translations.
- UI should show selected translation name when possible.

## 7. Writing style rules

### Do

- Use simple, clear Roman Urdu/English.
- Keep beginner explanation short.
- Keep “daily action” practical and small.
- Mention context when needed.
- Say “is ayah se ek guidance yeh samajh aati hai…” when summary is interpretive.
- Link to source note for tafsir claims.

### Do not

- Present personal opinions as tafsir.
- Make legal rulings/fatwas.
- Overstate a command beyond the ayah/context.
- Use aggressive, shaming, or manipulative tone.
- Use AI-generated content directly in production.
- Create sectarian debate content in V1.

## 8. Guided Help rules

The Guided Help feature must not be a general fatwa bot.

Allowed:

- Search approved direct messages.
- Suggest relevant ayahs/topics.
- Show approved simple explanations.
- Suggest approved daily actions.

Not allowed:

- New tafsir generation.
- Fatwa answers.
- Complex fiqh verdicts.
- “Allah definitely means X” phrasing unless directly from approved source.
- Medical/legal/financial religious rulings.

Fallback copy:

```text
Is sawal mein detail fiqh/scholar guidance ki zarurat ho sakti hai. Main aapko related ayat dikha sakta hoon, lekin final ruling ke liye qualified scholar se poochna behtar hai.
```

## 9. AI/RAG future rules

If an LLM is added later:

1. It must retrieve only approved content.
2. It must cite direct message/source references.
3. It must refuse unsupported answers.
4. It must log retrieval IDs for audit.
5. It must not answer from model memory.
6. It must show uncertainty when sources are insufficient.
7. It must route fatwa questions to scholar referral.

System instruction idea:

```text
Answer only using approved Quran direct-message content provided in context. If context is insufficient, say you do not have enough approved content. Do not issue fatwas. Always include references.
```

## 10. Admin review checklist

Before publishing each direct message:

- Arabic ayah source verified.
- Ayah reference verified.
- Translation source verified.
- Direct address category verified.
- Explanation accurate and not overextended.
- Command summary matches ayah/context.
- Avoid summary is justified.
- Daily action is safe and practical.
- Reflection prompt is respectful.
- Topics are relevant.
- Tafsir note has source.
- Reviewer approved.

## 11. Sensitive content handling

If an ayah/topic touches complex subjects:

- Keep V1 explanation general.
- Avoid detailed rulings.
- Add “learn with scholar” note.
- Do not create controversy-first UX.

## 12. Database enforcement ideas

- Add `status` to all editorial tables.
- Add `reviewed_by` and `reviewed_at`.
- Add model validation before status changes.
- Public queryset manager returns only approved/published.
- Admin action requires staff permission.

## 13. Public disclaimer

Use a short, respectful footer/modal text:

```text
Quran Arabic and translations are sourced from the database. Explanations and daily actions are simplified learning notes and should be reviewed by qualified editors/scholars. For detailed religious rulings, consult a qualified scholar.
```


---

# Implementation Backlog — 111 Qur’an V1

## Phase 0 — Project setup

### Backend

- [ ] Create `D:\_111Quraan\backend` Django project.
- [ ] Install dependencies:
  - Django
  - djangorestframework
  - django-cors-headers
  - mysqlclient or PyMySQL
  - python-dotenv / django-environ
  - djangorestframework-simplejwt if using JWT
  - pytest / pytest-django
- [ ] Configure `.env` loading.
- [ ] Configure MySQL database.
- [ ] Configure CORS for React dev server.
- [ ] Add health endpoint.

### Frontend

- [ ] Create `D:\_111Quraan\frontend` Vite React TS app.
- [ ] Install dependencies:
  - react-router-dom
  - @tanstack/react-query optional
  - tailwindcss
  - lucide-react optional
- [ ] Configure Tailwind.
- [ ] Create API service wrapper.
- [ ] Create app shell and routes.

## Phase 1 — Quran source models

- [ ] Create Django app `quran`.
- [ ] Add `Surah`, `Ayah`, `Edition`, `AyahEdition` models.
- [ ] Decide `managed = False` if existing tables imported from dump.
- [ ] Create admin read-only display for source tables.
- [ ] Build endpoints:
  - [ ] `/api/surahs/`
  - [ ] `/api/ayahs/`
  - [ ] `/api/editions/`
- [ ] Add tests for source read endpoints.

## Phase 2 — Direct Messages domain

- [ ] Create Django app `direct_messages`.
- [ ] Add models:
  - [ ] DirectAddress
  - [ ] Topic
  - [ ] WordNote
  - [ ] TafsirNote
  - [ ] RelatedDirectAddress
- [ ] Add review status fields.
- [ ] Register models in Django Admin.
- [ ] Add admin filters/search.
- [ ] Create seed CSV importer.
- [ ] Import sample seed data.
- [ ] Build endpoints:
  - [ ] `/api/direct-addresses/`
  - [ ] `/api/direct-addresses/{id}/`
  - [ ] `/api/topics/`
  - [ ] `/api/daily-message/`
- [ ] Add tests for filtering/search/detail.

## Phase 3 — Frontend shell and landing

- [ ] Implement design tokens.
- [ ] Create `LandingPage`.
- [ ] Create `AppShell` with navigation.
- [ ] Create `TopSearch`.
- [ ] Create responsive layout.
- [ ] Add route structure.

Routes:

```text
/
/app
/app/messages
/app/messages/:id
/app/topics
/app/course
/app/journal
/app/guided-help
/app/profile
```

## Phase 4 — Dashboard and direct messages UI

- [ ] Build `DailyMessageCard` connected to API.
- [ ] Build `DirectMessageCard`.
- [ ] Build `DirectMessagesPage` filters.
- [ ] Build search integration.
- [ ] Build `DirectMessageDetail` page/drawer.
- [ ] Add tabs: Meaning, Action, Words, Tafsir, Related.
- [ ] Add loading/error states.
- [ ] Ensure Arabic RTL display.

## Phase 5 — Auth and learning data

- [ ] Implement registration/login or dev login.
- [ ] Create `accounts` app and profile model.
- [ ] Create `learning` app.
- [ ] Add Bookmark model/API.
- [ ] Add ActionProgress model/API.
- [ ] Add JournalEntry model/API.
- [ ] Frontend: bookmark button.
- [ ] Frontend: mark action done.
- [ ] Frontend: journal editor/list.
- [ ] Add auth guards for private routes.

## Phase 6 — Topics and course

- [ ] Build Topics page.
- [ ] Build topic result list.
- [ ] Create CourseModule/Lesson models or static JSON for V1.
- [ ] Build Course page.
- [ ] Add lesson progress.

## Phase 7 — Guided Help

- [ ] Implement retrieval-only backend endpoint.
- [ ] Match query against topics/direct message text.
- [ ] Return top 3–5 approved results.
- [ ] Add safety fallback.
- [ ] Build chat-style frontend.
- [ ] Add “Open Deep Dive” action.

## Phase 8 — Admin/review workflow

- [ ] Configure Django Admin groups/permissions.
- [ ] Add review fields to admin forms.
- [ ] Add admin actions: approve, publish, reject.
- [ ] Add validation before publishing.
- [ ] Optional frontend review panel for staff.

## Phase 9 — QA and polish

- [ ] Add API tests.
- [ ] Add importer tests.
- [ ] Test mobile layout.
- [ ] Test Arabic display.
- [ ] Test empty/error states.
- [ ] Test auth/private journal access.
- [ ] Test public API hides draft content.
- [ ] Update README.
- [ ] Add screenshots.

## Phase 10 — V1 demo checklist

Demo path:

1. Open landing page.
2. Click Start Journey.
3. See daily message.
4. Open Deep Dive.
5. Bookmark.
6. Mark action done.
7. Write journal note.
8. Search “speech.”
9. Open Topics.
10. Ask Guided Help: “mujhe zubaan control chahiye.”
11. Open Django Admin and show review status.

## Suggested priority if time is short

Build these first:

1. Backend DirectAddress list/detail.
2. Frontend Dashboard + Direct Messages + Detail.
3. Bookmark/action done.
4. Journal.
5. Guided Help retrieval.
6. Admin review.

Everything else can be refined later.


---

# Test Plan — 111 Qur’an V1

## 1. Backend tests

### Health

- [ ] `GET /api/health/` returns 200.

### Quran source

- [ ] `GET /api/surahs/` returns surahs.
- [ ] `GET /api/ayahs/?surah_id=1` returns ayahs from Al-Fatiha.
- [ ] `GET /api/editions/?language=en&type=translation` returns editions.

### Direct messages

- [ ] List endpoint returns only approved/published content for public user.
- [ ] Staff/admin can see draft via admin, not public API.
- [ ] Filter by category works.
- [ ] Filter by topic works.
- [ ] Search by reference works.
- [ ] Search by text/topic works.
- [ ] Detail endpoint returns Arabic, translation, guidance, topics, notes.
- [ ] Detail endpoint returns 404 for draft/unpublished public item.

### Importer

- [ ] CSV importer resolves ayah by surah number + ayah number.
- [ ] CSV importer creates topics.
- [ ] CSV importer updates existing DirectAddress without duplicate.
- [ ] CSV importer reports missing ayahs clearly.

### Auth/private data

- [ ] Anonymous user cannot create journal.
- [ ] Authenticated user can create journal.
- [ ] User cannot read another user’s journal.
- [ ] Bookmark unique constraint prevents duplicates.
- [ ] Action progress can be marked done.

### Guided Help

- [ ] Query “speech” returns speech-related direct message.
- [ ] Query with no match returns safe fallback.
- [ ] Draft content is never returned.
- [ ] Response includes references.

## 2. Frontend tests/manual QA

### Landing

- [ ] CTA visible above fold.
- [ ] Mobile layout works.
- [ ] Concept is clear.

### Dashboard

- [ ] Daily message loads from API.
- [ ] Deep Dive button works.
- [ ] Bookmark updates UI.
- [ ] Action Done updates progress.

### Direct Messages

- [ ] Cards render correctly.
- [ ] Arabic is readable and RTL.
- [ ] Category filters work.
- [ ] Topic/search works.
- [ ] Empty state appears.

### Detail

- [ ] All tabs open.
- [ ] Meaning shows translation.
- [ ] Action shows command/avoid/action/reflection.
- [ ] Words show notes if available.
- [ ] Tafsir shows source/review badge.
- [ ] Related cards open correctly.

### Journal

- [ ] Create note.
- [ ] Edit note.
- [ ] Delete note.
- [ ] Notes are private to logged-in user.

### Guided Help

- [ ] User query returns relevant result.
- [ ] “Open Deep Dive” works.
- [ ] No-match fallback is respectful.

## 3. Content QA

For each direct message:

- [ ] Ayah reference correct.
- [ ] Arabic source correct.
- [ ] Category correct.
- [ ] Translation source known.
- [ ] Explanation reviewed.
- [ ] Command summary does not overstate.
- [ ] Avoid summary is supported.
- [ ] Daily action is safe and practical.
- [ ] Reflection question is respectful.
- [ ] Topics relevant.
- [ ] Tafsir source provided where tafsir note exists.

## 4. Accessibility QA

- [ ] Keyboard navigation works.
- [ ] Buttons have accessible names.
- [ ] Color contrast acceptable.
- [ ] Arabic text uses `dir="rtl"`.
- [ ] Mobile tap targets are large enough.
- [ ] Forms show validation messages.

## 5. Security QA

- [ ] `.env` not committed.
- [ ] Secret key not hard-coded.
- [ ] CORS restricted.
- [ ] Admin routes protected.
- [ ] Journal endpoints require ownership.
- [ ] Draft content hidden from public API.
- [ ] SQL injection protected via ORM.
- [ ] Errors do not leak stack traces in production.

## 6. Definition of ready for demo

- [ ] `docker-compose up` or documented local setup works.
- [ ] Backend API available.
- [ ] Frontend available.
- [ ] Sample content imported.
- [ ] Demo journey can be completed end-to-end.
- [ ] README has setup and troubleshooting.


---

# Fable / Coding Model Rules — 111 Qur’an

Use these rules while generating code.

## Absolute rules

1. Build in `D:\_111Quraan`.
2. Use MySQL + Django + React TypeScript.
3. Do not turn this into a generic Quran app. The main experience is the 111 direct messages.
4. Do not hard-code Quran Arabic in React components. Read from backend/database.
5. Do not generate public tafsir/explanations at runtime.
6. Only approved/published DirectAddress content appears in public APIs.
7. Keep V1 simple and working before adding extras.
8. All private journal/progress endpoints must require authentication.
9. Include README setup steps.
10. Include tests for core backend endpoints.

## Coding rules

- Use clear, boring, maintainable code.
- Prefer Django REST Framework ModelViewSet/ListAPIView where suitable.
- Use serializers to control public fields.
- Use `select_related` and `prefetch_related` for DirectAddress APIs.
- Validate review status transitions.
- Use environment variables.
- Keep frontend components small.
- Use TypeScript types for API responses.
- Handle loading/error/empty states.

## Naming rules

Product terms:

- Use `DirectAddress` for one curated Quran direct-message item.
- Use `DirectMessage` only as UI label if needed.
- Use category keys:
  - `ay_imaan_walo`
  - `ay_logo`
  - `ay_insaan`
  - `other`

## UI rules

- Use dark emerald/gold theme.
- Arabic text must be large and RTL.
- Every direct-message card must show action-oriented copy.
- Keep Dashboard focused on one daily message.
- Deep Dive should be optional, not forced.

## Content rules

- Treat explanation fields as editorial content.
- Add status, reviewer, and source fields.
- Do not show draft/rejected content publicly.
- Guided Help must retrieve approved content only.
- If unsure, show safe fallback rather than inventing an answer.

## V1 feature limits

Do not build these unless explicitly requested later:

- Prayer times
- Donations
- Social comments
- Group discussions
- Audio player as main feature
- Native mobile app
- Complex AI fatwa system
- Marketplace
- Leaderboard

## Final deliverables expected

- Working backend
- Working frontend
- MySQL configuration
- Import commands
- Seed data support
- Admin review workflow
- README
- Tests
