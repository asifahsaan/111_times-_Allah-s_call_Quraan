# 111 Qur'an — Allah ki Pukaar

A focused learning app around the Qur'an's **111 direct-address ayahs** — where Allah calls out
"Ay imaan walo", "Ay logo", "Ay insaan" — turned into simple explanations, clear commands, and
one practical daily action each.

> "Qur'an mein Allah ne mujhe directly pukaar kar kya kaha, aur main aaj us par kaise amal karoon?"

**Stack:** MySQL 8 · Django 5 + Django REST Framework · React 19 + TypeScript + Vite · Tailwind CSS 4

The original Quran source-database documentation is preserved at [docs/QURAN_DATABASE.md](docs/QURAN_DATABASE.md).

---

## Repository layout

```
D:\_111Quraan\
  backend\          Django project (config + apps: quran, direct_messages, learning, accounts, content_review)
  frontend\         React + TypeScript + Vite app
  data\quran.sql    Quran source dump (114 surahs, 6,236 ayahs, 134 editions, 835k translations)
  seed\             Development seed CSV for direct addresses (sample — NOT the final verified 111 list)
  docs\             Documentation
  _handoff\         Product/requirements documents (read-only)
  reference\        HTML prototype (visual reference)
  docker-compose.yml  MySQL 8 container (host port 3307)
  .env.example      Environment template
```

## Prerequisites (Windows)

- Python 3.12+
- Node.js 20+
- Docker Desktop (for MySQL) — or your own MySQL 8 server

## Setup

All commands below are run from `D:\_111Quraan` in PowerShell.

### 1. Environment

```powershell
Copy-Item .env.example .env
# Adjust passwords/ports if needed. Defaults work with the docker-compose below.
```

### 2. MySQL (Docker)

The compose file maps MySQL to host port **3307** (3306 is often taken).

```powershell
docker compose up -d db
```

Import the Quran source dump (one-time, ~1–2 minutes):

```powershell
docker exec -i quraan111_mysql mysql -uroot -pquraan111root --default-character-set=utf8mb4 quran < data\quran.sql
```

> Using your own MySQL instead? Create a `quran` database, import `data\quran.sql`, and point
> `MYSQL_HOST`/`MYSQL_PORT`/credentials in `.env` at it.

### 3. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt

# Verify source tables were imported correctly
.\.venv\Scripts\python manage.py import_quran_source

# Create the app's own tables
.\.venv\Scripts\python manage.py migrate

# Import the sample direct addresses + build the sample course
.\.venv\Scripts\python manage.py import_direct_addresses ..\seed\direct_addresses_seed_sample.csv
.\.venv\Scripts\python manage.py create_sample_course

# Admin user for the review workflow
.\.venv\Scripts\python manage.py createsuperuser

# Run
.\.venv\Scripts\python manage.py runserver 8000
```

Backend: http://localhost:8000 · Django Admin: http://localhost:8000/admin/

### 4. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173 (dev server proxies `/api` to the backend on :8000).

### 5. Tests

```powershell
cd backend
.\.venv\Scripts\python -m pytest
```

31 tests cover the public API visibility rules, filters/search, daily message, bookmarks,
action progress, journal ownership, guided-help retrieval, the CSV importer, and the review
status workflow.

## Management commands

| Command | Purpose |
|---|---|
| `import_quran_source` | Verifies the source tables (surahs/ayahs/editions/ayah_edition) exist with expected counts |
| `import_direct_addresses <csv>` | Imports/updates curated direct addresses; resolves each row by surah + ayah number; idempotent |
| `create_sample_course` | Builds the sample course modules from imported direct addresses |

Seed CSV columns:

```
surah_number,ayah_number_in_surah,category,display_order,phrase_roman,
simple_explanation_roman_urdu,simple_explanation_english,command_summary,
avoid_summary,daily_action,reflection_question,topics,status
```

`topics` are `|`-separated slugs; `category` is one of `ay_imaan_walo`, `ay_logo`, `ay_insaan`, `other`.

> The bundled seed file is a development sample. The final verified 111 list will be
> imported with the same command when available.

## API overview

```
GET    /api/health/
GET    /api/surahs/  /api/ayahs/?surah_id=&q=  /api/editions/?language=&type=
GET    /api/direct-addresses/?category=&topic=&q=&bookmarked=&completed=&page=
GET    /api/direct-addresses/{id}/
GET    /api/topics/
GET    /api/daily-message/            (auth: next incomplete; guest: deterministic daily)
POST   /api/guided-help/query/        (retrieval-only, approved content, with safety note)
POST   /api/auth/register/  /api/auth/token/  /api/auth/token/refresh/
GET/PUT /api/profile/
POST   /api/bookmarks/   DELETE /api/bookmarks/{direct_address_id}/
POST   /api/action-progress/   GET /api/progress-summary/
GET/POST/PUT/DELETE /api/journal/     (private, owner-scoped)
GET    /api/course/   POST /api/lesson-progress/
```

Public endpoints only ever return direct addresses whose review status is `approved` or
`published`. Bookmarks, progress, and journal require a JWT (login/register in the app UI).

## Content review workflow

Editorial fields (explanations, command/avoid summaries, daily actions, tafsir notes) carry a
review status: `draft → pending_review → approved → published` (with `rejected`). Transitions
are validated; approvals require the core editorial fields and record reviewer + timestamp +
an audit `ReviewEvent`. Manage everything in Django Admin (Direct Addresses list has
approve/publish/reject actions). Quran source tables are read-only in admin.

## Troubleshooting

- **`(2003) Can't connect to MySQL`** — container not running (`docker compose up -d db`) or
  wrong `MYSQL_PORT` in `.env` (compose maps to 3307).
- **`Missing source tables`** from `import_quran_source` — run the dump import step above.
- **Frontend shows "Data load nahi ho saka"** — backend not running on :8000, or seed not imported.
- **Port 5173 in use** — Vite picks the next free port automatically; the `/api` proxy still works.
- **Mojibake in PowerShell output** — cosmetic; set `$env:PYTHONIOENCODING='utf-8'` if it bothers you.
