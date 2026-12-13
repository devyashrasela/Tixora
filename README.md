# Tixora — Event Ticket Booking System

**Tixora** is a full-stack Event Ticket Booking System built using strict **Test-Driven Development (Red-Green-Refactor)**, clean layered architecture, and PostgreSQL concurrency safety.

- **Architecture & Spec:** [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Coding & TDD Rules:** [AGENTS.md](./AGENTS.md)

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.x (sync `Session` + `psycopg`), Alembic, PyJWT, `bcrypt` |
| **Database** | PostgreSQL 16 (Neon: `tixora_prod`, `tixora_dev`, `tixora_test`) |
| **Backend Tests** | `pytest`, `pytest-cov`, `httpx` (`TestClient`), multi-threaded concurrency suite |
| **Frontend** | React (JSX), Vite, Tailwind CSS (District-Style Light UI), React Router, Axios, `lucide-react`, `qrcode.react` |
| **Frontend Tests** | Vitest, React Testing Library, `@testing-library/jest-dom` |
| **Deployment** | Render (Backend), Vercel (Frontend), Neon (PostgreSQL 16), GitHub Actions (CI) |

---

## Architecture Overview

### Backend Layering
`api/routes/` → `services/` → `repositories/` → PostgreSQL

- **Routes (`app/api/routes/`):** Parse/validate HTTP input, delegate to services, return Pydantic schemas. Zero business logic, zero SQL.
- **Services (`app/services/`):** Own business rules, transaction boundaries (`commit()`/`rollback()`), injectable `Clock` time checks, and `AppError` subclasses (`{"detail": "...", "code": "STABLE_CODE"}`).
- **Repositories (`app/repositories/`):** Concrete SQLAlchemy query classes (`flush()`/`refresh()` only). Atomic conditional `UPDATE` statements prevent overselling and double-cancellation under concurrent load.

### Frontend Design
- **District-Style Light UI:** White card surfaces and borders sit on a lavender-to-white page wash, with purple `#5B2BE0` as the primary accent.
- **Typography:** Be Vietnam Pro for interface text and DynaPuff for the text-only Tixora wordmark.
- **Event identity:** Category-specific covers use CSS gradients and emoji rather than copied logos or artist photos. The layout is responsive, with visible keyboard focus and reduced-motion support.

### Database Layout (Neon PostgreSQL 16)
One Neon project (`tixora`) with three isolated databases:
- `tixora_prod`: Production database (configured only in Render dashboard; never stored in local `.env`).
- `tixora_dev`: Local development database.
- `tixora_test`: Dedicated pytest database (`assert_test_database_url` refuses to run unless the DB name ends with `_test`).

> **Note on Cold Starts:** Free-tier Render and Neon instances scale down after inactivity. The first request after idle may take up to ~60 seconds while the backend and database wake up.

---

## Local Setup

### 1. Backend
```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
# Edit backend/.env with your local/Neon tixora_dev and tixora_test URLs and JWT_SECRET
alembic upgrade head
uvicorn app.main:app --reload
```

Seed an admin user locally:
```bash
cd backend
ADMIN_EMAIL=admin@tixora.dev ADMIN_PASSWORD=change-me-please python -m scripts.seed_admin
```

Run the backend test suite & coverage:
```bash
cd backend
.venv/bin/pytest --cov=app --cov-report=term-missing
```

### 2. Frontend
```bash
cd frontend
npm install
# Optional: create frontend/.env with VITE_API_URL=http://localhost:8000
npm run dev
```

Run frontend tests & production build:
```bash
cd frontend
npm test
npm run build
```

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default / Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL URL for dev/prod | `postgresql+psycopg://user:pass@host/tixora_dev` |
| `TEST_DATABASE_URL` | PostgreSQL URL for pytest (must end in `_test`) | `postgresql+psycopg://user:pass@host/tixora_test` |
| `JWT_SECRET` | Secret key for HS256 JWT signing | *(required in prod)* |
| `JWT_ALGORITHM` | JWT signing algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime in minutes | `1440` |
| `BCRYPT_ROUNDS` | Bcrypt work factor (`4` in tests, `12` in prod) | `12` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | `http://localhost:5173` |
| `ADMIN_EMAIL` | Seeded admin email (`scripts/seed_admin.py`) | — |
| `ADMIN_PASSWORD` | Seeded admin password (`scripts/seed_admin.py`) | — |
| `ADMIN_NAME` | Seeded admin display name | `Tixora Admin` |

### Frontend (`frontend/.env`)
| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend base URL | `http://localhost:8000` |

---

## API Endpoints

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a `user` account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `POST` | `/api/events` | Admin | Create an upcoming event |
| `GET` | `/api/events` | User | List upcoming events (`starts_at` ASC) |
| `GET` | `/api/events/search` | User | Filter by `q`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price` |
| `PUT` | `/api/events/{id}` | Admin | Update event details (never modifies `seats_available`) |
| `DELETE` | `/api/events/{id}` | Admin | Delete event (blocked with `409` if bookings exist) |
| `POST` | `/api/events/{id}/book` | User | Atomically book tickets |
| `POST` | `/api/events/{id}/add-seats` | Admin | Atomically add seats to an event |
| `GET` | `/api/bookings/me` | User | List caller's bookings (`booked_at` DESC) |
| `POST` | `/api/bookings/{id}/cancel` | Owner | Atomically cancel booking before event start & restore seats |

---

## Test Results & Coverage

### Backend (`pytest --cov=app --cov-report=term-missing`)
- **119 passed** across unit, service, API, Alembic migration, and multi-threaded concurrency tests (12 threads × 3 rounds with `threading.Barrier` on real PostgreSQL).
- **97% total coverage** across `app/`; combined service coverage is **92.8%** (`booking_service.py`: 100%, `auth_service.py`: 91%, `event_service.py`: 89%).
- The recorded backend validation used the existing Python 3.13.18 virtual environment; the project and CI target Python 3.12. Rerun after recreating the environment with Python 3.12.

### Frontend (`npm test`)
- **31 passed** across 13 Vitest test files, including authentication, search, booking, event forms, and admin event workflows.
- `npm run build` completes successfully.

---

## Key Design Decisions

1. **Role Locking & Idempotent Admin Seeding:** `POST /api/auth/register` always creates role `user`. Admin accounts are provisioned idempotently via `python -m scripts.seed_admin` on startup.
2. **Seat Integrity (`PUT` vs `add-seats`):** `PUT /api/events/{id}` cannot mutate `seats_available`; inventory is set when creating an event and adjusted through `book`, `cancel`, and `add-seats`.
3. **Referential Integrity on Delete:** Foreign keys use `ON DELETE RESTRICT`. Deleting an event with any existing bookings returns `409 EVENT_HAS_BOOKINGS`.
4. **Atomic Concurrency Control:** Booking uses `UPDATE events SET seats_available = seats_available - :n WHERE id = :id AND seats_available >= :n RETURNING seats_available`. Cancellation uses `UPDATE bookings SET status = 'cancelled' WHERE id = :id AND status = 'confirmed' RETURNING id` before atomically restoring seats.
5. **Money & Time Safety:** Event ticket prices use `Numeric(10, 2)` and booking totals use `Numeric(20, 2)`, both represented as Python `Decimal` (never `float`). All timestamps are timezone-aware UTC `timestamptz` driven by an injectable `Clock`.
6. **Uniform Error Contract:** All API errors (including Pydantic 422 validation errors) return `{"detail": "<string>", "code": "STABLE_CODE"}`.
7. **JWT Storage Trade-off:** Frontend stores the Bearer JWT in `localStorage` for SPA simplicity across Render/Vercel origins (note: XSS protection relies on React escaping and avoiding `dangerouslySetInnerHTML`).
8. **Category and Seat Bounds:** Event categories are normalized free-form strings up to 50 characters. Seat counts use PostgreSQL `INTEGER` capacity: initial inventory is `0..2,147,483,647`, and added seats cannot make the total exceed that limit.

---

## Live Demo & Screenshots

- **Frontend URL:** https://tixora-dev.vercel.app/
- **Backend URL:** https://tixora-hoe8.onrender.com/
- **API health:** https://tixora-hoe8.onrender.com/health
- **Admin login:** Use the `ADMIN_EMAIL` configured in Render. The password is stored only in Render environment variables and is not published here.

### Screenshots

#### Home - upcoming sample events

![Home page showing the seeded upcoming events](./docs/screenshots/home-events.png)

#### My bookings

![My bookings page showing a confirmed event booking](./docs/screenshots/my-bookings.png)

#### Ticket stub

![Ticket stub modal showing booking details and its QR code](./docs/screenshots/ticket-stub.png)

#### Admin events

![Admin page managing the seeded sample events](./docs/screenshots/admin-events.png)

### Deployment Data

Render runs Alembic migrations and `python -m scripts.seed_admin` at startup. When both `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, the script creates or reuses the configured admin account and creates four upcoming sample events across the concert, conference, sports, and theatre categories. Event seeding is idempotent: existing records with the sample event codes are left unchanged. No sample bookings are created. If either admin variable is missing, the script skips both admin and sample-event seeding.

---

## My AI Usage

- **Tools Used:** Antigravity AI coding assistant and GitHub Copilot (Copilot SDK in VS Code).
- **How It Was Used:**
  - Designed `ARCHITECTURE.md` and `AGENTS.md` from the assessment specification, including the ER diagram, error catalogue, and phase-by-phase Red-Green-Refactor checklist.
  - Executed strict TDD cycles sequentially: writing one failing test first, verifying the failure reason (including 3× RED runs for booking and cancel concurrency races), committing `test:`, writing minimal implementation code, running the full test suite, and committing `feat:`.
  - Built the React/Tailwind District-Style Light frontend and Vitest component tests, including custom event categories and admin event workflows.
- **Reflection:** Enforcing strict RED-before-GREEN commits and keeping concurrency fixes out until the multi-threaded race tests actually failed caught real race conditions and kept every commit focused and auditable. Full unedited session exports are stored in `prompts/`.
