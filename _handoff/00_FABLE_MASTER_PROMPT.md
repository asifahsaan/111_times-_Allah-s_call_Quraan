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
