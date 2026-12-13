# Tixora — Architecture & Development Plan

> **Document Role Attribution:** Written collaboratively wearing five hats: **Senior Software Architect** (structure, layering, trade-offs, deployment), **Senior Backend Engineer** (API contract, data model, concurrency, security, migrations), **Senior Frontend Engineer** (design system, routing, components, state, accessibility), **TDD Coach & QA Lead** (test strategy, Red-Green-Refactor workflow, commit discipline), and **Technical Writer** (clarity, scannability, traceability).
>
> **Source of Truth Precedence:** `Event Ticket Booking System Incubyte Assessment.pdf` > `ARCHITECTURE.md` > `AGENTS.md` > `.agents/skills/`.

---

## 1. Overview, Goals & Assessment Traceability

**Tixora** is a full-stack Event Ticket Booking System built as an Incubyte TDD Kata. Users register, log in, browse and search upcoming events, book tickets, and view or cancel their bookings. Admins create, update, and delete events and add seats.

Because the assessment grades **engineering process as much as the final product**, this architecture prioritizes:
- **Verifiable TDD history:** Every behavior is built in strict Red → Green → Refactor cycles with separate commits.
- **Clean, layered architecture (SOLID):** Thin routes, domain-focused services, concrete repositories, and pure UI components.
- **Correctness under concurrency:** Atomic SQL seat updates prevent overselling.
- **Transparent AI usage:** Co-author trailers on AI-assisted commits, unedited session logs in `prompts/`, and a "My AI Usage" section in `README.md`.

### Assessment Traceability Matrix
*(Hat: Technical Writer & Senior Software Architect)*

| PDF Requirement | Satisfied In |
|---|---|
| RESTful backend API (Python/FastAPI) | `backend/app/main.py`, `backend/app/api/routes/` |
| Real database (PostgreSQL, no SQLite/in-memory) | PostgreSQL 16 via SQLAlchemy 2.x + Alembic (`backend/alembic/`) |
| User registration & login + JWT auth | `POST /api/auth/register`, `POST /api/auth/login`, `app/core/security.py` |
| Event model (ID, code, name, venue, category, starts_at, price, seats) | `backend/app/models/event.py` |
| 5 Event endpoints (create, list upcoming, search, update, delete) | `backend/app/api/routes/events.py` |
| 4 Booking endpoints (book, add-seats, my bookings, cancel) | `backend/app/api/routes/bookings.py` & `events.py` |
| Unique event code (create & update) | DB `UNIQUE` constraint + `EventService` pre-check + `IntegrityError` catch |
| Ticket count >= 1, whole int, <= seats available | Pydantic `StrictInt` (`ge=1`) + atomic `UPDATE ... WHERE seats_available >= :n` |
| No booking of past events | `Event.has_started(now)` via injectable `Clock` |
| Booking record (user, event, tickets, total_price, booked_at, status) | `backend/app/models/booking.py` |
| Cancellation (owner only, before start, restores seats, no double cancel) | `BookingService.cancel_booking()` in single DB transaction |
| React + Tailwind SPA (auth, home, search/filter, book, my bookings, admin UI) | `frontend/src/` (District-style light UI matching `tixora-home-sample.html`) |
| Disabled "Book" button when sold out or started | `EventCard.jsx` driven by `has_started` / `is_sold_out` API flags |
| Visible Red-Green-Refactor commit history + high coverage | Git history (`test:`, `feat:`, `refactor:`) + `pytest --cov=app` (90%+ services) |
| Git + AI co-authorship + `prompts/` + `README.md` | Root `prompts/`, `README.md`, `Co-authored-by:` trailers |

---

## 2. Tech Stack & Rationale
*(Hat: Senior Software Architect)*

| Layer | Fixed Choice | Rationale |
|---|---|---|
| **Backend** | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.x, Alembic | FastAPI provides type-safe OpenAPI contracts and clean `Depends()` injection; SQLAlchemy 2.x + Alembic give explicit schema control and atomic SQL updates. |
| **Database** | PostgreSQL (Neon free plan: `tixora_prod`, `tixora_dev`, `tixora_test`) | Real relational ACID guarantees for concurrent seat booking; strictly satisfies "no in-memory/SQLite". |
| **Auth** | PyJWT + `bcrypt` | Minimal, standard, zero-bloat JWT signing and salted password hashing. |
| **Backend Tests** | `pytest`, `pytest-cov`, `httpx`/`TestClient` | Real-Postgres transaction-rollback tests + thread-based concurrency tests + deterministic time via injectable `Clock`. |
| **Frontend** | React (JSX), Vite, Tailwind CSS, React Router, Axios, `lucide-react`, `qrcode.react` | Fast SPA build, utility-first Aurora glass design tokens, lightweight icons, and client-side QR rendering on ticket stubs. |
| **Frontend Tests** | Vitest, React Testing Library, MSW | Fast DOM behavior tests with network-level API mocking. |
| **CI / Hosting** | GitHub Actions; Render (backend), Vercel (frontend), Neon (DB) | Zero-cost demo deployment; GitHub Actions runs `pytest` against a real Postgres service container. Docker is **not** used in development. |

---

## 3. Repository Layout
*(Hat: Senior Software Architect)*

```text
tixora/
├── ARCHITECTURE.md
├── AGENTS.md
├── README.md
├── .gitignore
├── .github/
│   └── workflows/
│       └── ci.yml
├── render.yaml                      # Root Render Blueprint (rootDir: backend)
├── docs/
│   ├── design/
│   └── screenshots/
├── prompts/                         # Unedited AI chat exports (mandatory)
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app factory, CORS, exception handlers, /health
│   │   ├── exceptions.py            # Domain exceptions (AppError hierarchy)
│   │   ├── core/
│   │   │   ├── config.py            # pydantic-settings (DATABASE_URL, JWT_SECRET, etc.)
│   │   │   ├── database.py          # Engine, SessionLocal, get_db
│   │   │   ├── security.py          # bcrypt hashing, PyJWT encode/decode
│   │   │   └── clock.py             # Injectable Clock (SystemClock / FixedClock)
│   │   ├── models/
│   │   │   ├── base.py              # DeclarativeBase + naming conventions
│   │   │   ├── user.py
│   │   │   ├── event.py
│   │   │   └── booking.py
│   │   ├── schemas/
│   │   │   ├── auth.py
│   │   │   ├── event.py
│   │   │   └── booking.py
│   │   ├── repositories/            # Concrete DB access classes only
│   │   │   ├── user_repo.py
│   │   │   ├── event_repo.py
│   │   │   └── booking_repo.py
│   │   ├── services/                # All business rules & transaction orchestration
│   │   │   ├── auth_service.py
│   │   │   ├── event_service.py
│   │   │   └── booking_service.py
│   │   └── api/
│   │       ├── deps.py              # Depends() for db, repos, clock, current_user, require_admin
│   │       └── routes/
│   │           ├── auth.py
│   │           ├── events.py
│   │           └── bookings.py
│   ├── alembic/
│   │   ├── env.py
│   │   └── versions/
│   ├── alembic.ini
│   ├── scripts/
│   │   └── seed_admin.py            # Idempotent admin seeder from env vars
│   ├── tests/
│   │   ├── conftest.py              # TEST_DATABASE_URL, db_session, client, factories, tokens
│   │   ├── unit/                    # Pure domain/helper tests (no DB)
│   │   ├── services/                # Service tests against real Postgres (rollback per test)
│   │   ├── api/                     # FastAPI TestClient integration tests
│   │   └── concurrency/             # Multi-threaded race condition tests (committed data + cleanup)
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   ├── pytest.ini
│   └── .env.example
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vercel.json                  # SPA rewrite to /index.html
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   ├── client.js            # Axios instance, Bearer token interceptor, 401 logout
        │   ├── authApi.js
        │   ├── eventsApi.js
        │   └── bookingsApi.js
        ├── context/
        │   └── AuthContext.jsx
        ├── hooks/
        │   ├── useAuth.js
        │   ├── useEvents.js
        │   ├── useBookings.js
        │   └── useDebounce.js
        ├── components/
        │   ├── ui/                  # GlassCard, Button, Input, Select, Modal, Badge, Spinner, Skeleton, Toast, EmptyState, ConfirmDialog
        │   ├── layout/              # TopBar, Logo, UserMenu, AuthButton, Footer, AccountLayout, AccountSidebar, ProtectedRoute, AdminRoute
        │   ├── search/              # SearchBar, CategorySelect, FilterPopover
        │   ├── events/              # EventCarousel, EventCard, EventGrid, BookTicketsModal, TicketCounter, CategoryCover
        │   ├── bookings/            # BookingCard, BookingGrid, StatusPills, TicketStubModal, CancelBookingButton
        │   ├── admin/               # AdminEventTable, EventForm, AddSeatsModal, DeleteEventDialog
        │   └── home/                # HeroSection, FaqAccordion
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── MyBookingsPage.jsx
        │   ├── AdminEventsPage.jsx
        │   └── NotFoundPage.jsx
        ├── routes/
        │   └── AppRoutes.jsx
        ├── utils/
        │   ├── format.js
        │   ├── eventStatus.js
        │   └── validators.js
        └── test/
            ├── setup.js
            └── mswHandlers.js
```

---

## 4. Backend Architecture
*(Hat: Senior Backend Engineer)*

### 4.1 Layering & Dependency Rules
Strict unidirectional flow: **`routes` → `services` → `repositories` → `database`**.
- **Routes (`app/api/routes/`):** Parse/validate HTTP inputs via Pydantic, invoke service via `Depends()`, return response schema. Zero business rules, zero SQL.
- **Services (`app/services/`):** Own all business rules, validation, transaction boundaries (`commit()`/`rollback()`), and raise domain exceptions (`AppError` subclasses). Never import FastAPI `HTTPException`.
- **Repositories (`app/repositories/`):** Concrete classes encapsulating SQLAlchemy 2.x queries (`flush()`, `refresh()`, never `commit()`). No abstract base classes (one adapter = concrete class per `codebase-design`).
- **Injection (`app/api/deps.py`):** Provides `get_db`, repositories, `get_clock`, `get_current_user`, and `require_admin`.

### 4.2 Data Model & ER Diagram

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    EVENTS ||--o{ BOOKINGS : has

    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        enum role "user | admin"
        timestamptz created_at
    }

    EVENTS {
        uuid id PK
        string event_code UK
        string name
        string venue
        string category "1–50 chars; examples: concert, conference, sports, theatre"
        timestamptz starts_at
        numeric ticket_price "Numeric(10,2) CHECK >= 0"
        int seats_available "CHECK >= 0"
        timestamptz created_at
        timestamptz updated_at
    }

    BOOKINGS {
        uuid id PK
        uuid user_id FK "ON DELETE RESTRICT"
        uuid event_id FK "ON DELETE RESTRICT"
        int tickets "CHECK >= 1"
        numeric total_price "Numeric(20,2) CHECK >= 0"
        timestamptz booked_at
        enum status "confirmed | cancelled"
        timestamptz cancelled_at "nullable"
    }
```

**Constraints & Indexes:**
- **Validation Constraints:**
  - `users.name`: 1–100 chars; `users.email`: valid email, max 255 chars, normalized (trimmed & lowercased); password: min 8 chars, max **72 UTF-8 bytes** (bcrypt limit).
  - `events.name`: 1–150 chars; `events.venue`: 1–200 chars; `events.event_code`: 2–32 chars, normalized uppercase, matching `^[A-Z0-9][A-Z0-9_-]{1,31}$`.
  - `events.ticket_price`: `Numeric(10, 2)` mapped to `decimal.Decimal` (never `float`); range `0..99,999,999.99`, with higher values rejected as `422 VALIDATION_ERROR` before reaching PostgreSQL.
  - `events.seats_available` (on create) and `seats` (on `add-seats`): `StrictInt`; create accepts `0..2,147,483,647`, add-seats accepts `1..2,147,483,647`, and the resulting total must not exceed `2,147,483,647`. This upper bound is PostgreSQL `INTEGER` storage capacity, not a business cap.
  - `bookings.total_price`: `Numeric(20, 2)` with `CHECK (total_price >= 0)` to hold valid ticket-price products without overflowing.
- **Foreign Keys & Indexes:**
  - `bookings.user_id` and `bookings.event_id` use `ON DELETE RESTRICT`.
  - `events.event_code` (`UNIQUE` index), `events.starts_at` (B-tree index), `events.category` (B-tree index).
  - `bookings.user_id` (B-tree index), `bookings.event_id` (FK index).
  - `users.email` (`UNIQUE` index, stored lowercase).
  - All timestamps use `DateTime(timezone=True)` stored in UTC.

### 4.3 Endpoint Contract

All endpoints except `/health`, `/api/auth/register`, and `/api/auth/login` require `Authorization: Bearer <jwt>`.
*(Route ordering note: No `GET /api/events/{id}` endpoint exists; if one is added later, declare `/api/events/search` before it.)*

| # | Method | Path | Access | Success | Main Errors |
|---|---|---|---|---|---|
| - | `GET` | `/health` | Public | `200` `{"status": "ok"}` | - |
| 1 | `POST` | `/api/auth/register` | Public | `201` User summary | `409` email taken, `422` |
| 2 | `POST` | `/api/auth/login` | Public | `200` `{"access_token", "token_type", "user"}` | `401` invalid credentials |
| 3 | `POST` | `/api/events` | Admin | `201` Event response | `403`, `409` duplicate code, `422` |
| 4 | `GET` | `/api/events` | User | `200` List of upcoming events | `401` |
| 5 | `GET` | `/api/events/search` | User | `200` Filtered upcoming events | `401`, `422` |
| 6 | `PUT` | `/api/events/{id}` | Admin | `200` Updated event | `403`, `404`, `409` duplicate code, `422` |
| 7 | `DELETE` | `/api/events/{id}` | Admin | `204` No content | `403`, `404`, `409` has bookings |
| 8 | `POST` | `/api/events/{id}/book` | User | `201` Booking response | `404`, `409` seats/started, `422` |
| 9 | `POST` | `/api/events/{id}/add-seats` | Admin | `200` Updated event | `403`, `404`, `422` |
| 10 | `GET` | `/api/bookings/me` | User | `200` User's bookings list | `401` |
| 11 | `POST` | `/api/bookings/{id}/cancel` | Owner | `200` Updated booking | `403`, `404`, `409` already cancelled/started |

**Key Request/Response Examples:**
- **Book (`POST /api/events/{id}/book`):**
  - Request: `{ "tickets": 2 }` (`StrictInt`, `>= 1`)
  - Response (`201`):
    ```json
    {
      "id": "uuid",
      "user_id": "uuid",
      "event_id": "uuid",
      "tickets": 2,
      "total_price": "199.98",
      "booked_at": "2026-12-12T12:00:00Z",
      "status": "confirmed",
      "cancelled_at": null,
      "can_cancel": true,
      "event": {
        "id": "uuid",
        "event_code": "CONF-2026",
        "name": "PyCon India",
        "venue": "Bengaluru",
        "category": "conference",
        "starts_at": "2026-12-20T09:00:00Z"
      }
    }
    ```
- **Add Seats (`POST /api/events/{id}/add-seats`):** Request `{ "seats": 50 }` (`StrictInt`, `1..2,147,483,647`); the resulting `seats_available` must remain within the PostgreSQL `INTEGER` range.
- **Search (`GET /api/events/search`):** Optional combinable query params: `q` (name `ILIKE`), `venue` (`ILIKE`), `category`, `date_from`, `date_to`, `min_price`, `max_price`.
  - `date_from` and `date_to` must be ISO-8601 strings **with timezone** (`Z` or offset) and are **inclusive** (`starts_at >= date_from`, `starts_at <= date_to`); naive datetimes or `date_from > date_to` return `422 VALIDATION_ERROR`.
  - `min_price > max_price` returns `422 VALIDATION_ERROR`.
- **Time Semantics & Listing Rules:**
  - **Started:** `starts_at <= now` (via injected `Clock`).
  - **Upcoming:** `starts_at > now`. `GET /api/events` returns all upcoming events sorted by `starts_at ASC`, including sold-out events (`seats_available == 0`) with `is_sold_out: true`.
  - **`PUT /api/events/{id}`:** Replaces **all** editable fields (`event_code`, `name`, `venue`, `category`, `starts_at`, `ticket_price`) and never touches `seats_available`. Setting `starts_at <= now` returns `422 VALIDATION_ERROR`.
- **Event Response Derived Flags:** Every event object includes `has_started: bool` and `is_sold_out: bool` computed server-side using the injected `Clock`.

### 4.4 Uniform Error Shape & Error-Code Catalogue
All error responses (including Pydantic `RequestValidationError` overrides) return a JSON object where `detail` is always a **string**:
```json
{ "detail": "Human-readable explanation", "code": "STABLE_CODE" }
```

| HTTP Status | `code` | Trigger |
|---|---|---|
| `422` | `VALIDATION_ERROR` | Invalid types (`2.5` or `"2"` tickets), password `< 8` chars or `> 72` bytes, invalid email, naive `date_from`/`date_to`, `min_price > max_price`, past `starts_at` on create/update, negative price/seats, ticket price above `99,999,999.99`, invalid `event_code` format, create seats above `2,147,483,647`, or add-seats count/result above that database limit |
| `401` | `NOT_AUTHENTICATED` | Missing, malformed, or expired/invalid JWT (via `HTTPBearer(auto_error=False)`) |
| `401` | `INVALID_CREDENTIALS` | Wrong login email or password (identical error for both) |
| `403` | `FORBIDDEN` | Non-admin hitting admin endpoint, or non-owner cancelling a booking |
| `404` | `NOT_FOUND` | Event ID or Booking ID does not exist |
| `409` | `EMAIL_TAKEN` | Email already registered |
| `409` | `EVENT_CODE_EXISTS` | Duplicate `event_code` on create or update |
| `409` | `INSUFFICIENT_SEATS` | Requested tickets exceed `seats_available` |
| `409` | `EVENT_STARTED` | Booking or cancelling after `event.starts_at <= clock.now()` |
| `409` | `BOOKING_ALREADY_CANCELLED` | Cancelling a booking whose status is already `cancelled` |
| `409` | `EVENT_HAS_BOOKINGS` | Deleting an event that has existing bookings |

**Cancellation Check Order (`POST /api/bookings/{id}/cancel`):**
1. Booking exists → else `404 NOT_FOUND`
2. `booking.user_id == current_user.id` → else `403 FORBIDDEN`
3. `booking.status == "confirmed"` → else `409 BOOKING_ALREADY_CANCELLED`
4. `not event.has_started(clock.now())` → else `409 EVENT_STARTED`

### 4.5 Business-Rule Enforcement Table

| Rule | Where Enforced | Mechanism |
|---|---|---|
| Unique `event_code` | DB + `EventService` | DB `UNIQUE` constraint + service pre-check + catch `IntegrityError` → `EVENT_CODE_EXISTS` |
| Whole int tickets `>= 1` | Schema (`BookRequest`) | Pydantic `StrictInt` (`ge=1`) rejects `2.5`, `"2"`, `0`, `-1` with `422` before DB touch |
| Seats `<= seats_available` | `EventRepository` + DB | Atomic conditional `UPDATE` + `CHECK (seats_available >= 0)` (introduced in Phase 5 after concurrency test) |
| No booking past events | `BookingService` + `Event` | `if event.has_started(clock.now()): raise ConflictError(..., "EVENT_STARTED")` |
| Immutable price snapshot | `BookingService` | `total_price = event.ticket_price * tickets` at booking time |
| Cancellation rules | `BookingService` + `BookingRepository` | Check order (`404` → `403` → `409` already cancelled → `409` started), then atomic conditional `UPDATE` on `bookings WHERE status='confirmed'` and restore seats only if a row was returned |
| Registration role lock | `AuthService` | Hardcode `role = UserRole.USER` regardless of input |
| `PUT` cannot alter seats | `EventUpdate` schema | `seats_available` excluded from `EventUpdate` schema |

### 4.6 Concurrency Strategy
To prevent overselling and double-cancellation under concurrent requests:
1. **Booking Race Fix (`BookingService.book_tickets`):** After validating the plain read-check-decrement flow in Phase 4, Phase 5 proves the race with a multi-threaded `threading.Barrier` test and switches `EventRepository` to an **atomic conditional update**:
   ```sql
   UPDATE events
   SET seats_available = seats_available - :tickets
   WHERE id = :event_id AND seats_available >= :tickets
   RETURNING seats_available;
   ```
   If `0` rows are returned, the service checks whether the event exists (`404`) or lacks seats (`409 INSUFFICIENT_SEATS`) and rolls back. If `1` row is returned, PostgreSQL's row-level write lock serializes concurrent updates on that row; the `Booking` row is inserted in the **same transaction**, then committed.
2. **Cancel Race Fix (`BookingService.cancel_booking`):** To prevent two concurrent cancel requests from restoring seats twice, `BookingRepository` executes an **atomic conditional update** on `bookings`:
   ```sql
   UPDATE bookings
   SET status = 'cancelled', cancelled_at = :now
   WHERE id = :booking_id AND status = 'confirmed'
   RETURNING id;
   ```
   `events.seats_available` is restored **only if a row was returned**, using an atomic `UPDATE events SET seats_available = seats_available + :n WHERE id = :event_id`; if `0` rows are returned, the service rolls back and raises `409 BOOKING_ALREADY_CANCELLED`. Verified by a dedicated `threading.Barrier` concurrency test in `tests/concurrency/`.
3. **Concurrency Test Discipline:** Both booking and cancel concurrency tests use **at least 10 threads** synchronized with `threading.Barrier`, repeated over **several rounds**, with the SQLAlchemy pool size `>=` thread count, asserting on committed data (`count(confirmed bookings) == initial seats_available` and `final seats_available >= 0`).
4. **Add Seats:** `add_seats` similarly uses atomic `seats_available = seats_available + :seats` to avoid lost updates.

### 4.7 Security Rules
- Passwords hashed with `bcrypt` using `BCRYPT_ROUNDS` env var (`12` default in dev/prod, `4` in tests); max password length is **72 UTF-8 bytes** (rejected with `422 VALIDATION_ERROR`). Passwords and tokens are never logged or returned in schemas.
- JWT signed with HS256 using `JWT_SECRET` from environment variables; expiry configured via `ACCESS_TOKEN_EXPIRE_MINUTES`. Payload carries **only `sub` (user ID) and `exp`**; `get_current_user` loads the user and current `role` from the database on each request.
- Protected endpoints use `HTTPBearer(auto_error=False)` so missing or invalid tokens consistently return `401 NOT_AUTHENTICATED`.
- Login returns the identical `401 INVALID_CREDENTIALS` error for both unknown email and wrong password.
- CORS restricted to explicit origins in `ALLOWED_ORIGINS`.
- Admin account is never created via `/api/auth/register`; provisioned only via `scripts/seed_admin.py` using env vars.

---

## 5. Frontend Architecture
*(Hat: Senior Frontend Engineer)*

### 5.1 Design System: District-Style Light UI
- **Visual Direction:** White header and `Card` surfaces (`border-line`), a lavender-to-white page wash (`#fff linear-gradient(180deg, #EDE9FC 0%, #F7F5FE 55%, #fff 100%) top / 100% 640px no-repeat`), one purple accent (`#5B2BE0`), and a dark footer (`#1d1d20` with `#a78bfa` accent). No glassmorphism, no `backdrop-blur`, and no dark aurora background.
- **Typography:** **Be Vietnam Pro** (weights 400–800) for all UI text and **DynaPuff** (weights 500–700, `font-brand`) exclusively for the text-only `"Tixora"` wordmark, loaded via Google Fonts `<link>` in `index.html`.
- **Design Tokens:** Centralized in `frontend/tailwind.config.js` (`brand` `#5B2BE0`/`#4A1FC4`/`#EDE9FC`/`#F3F1FC`, `ink` `#16131F`, `mute` `#5F5B72`, `line` `#E4E1F0`). **All** card surfaces use `<Card>` (white, 1px `line` border, large rounded corners).
- **Originality:** Inspired by District's layout structure and `tixora-home-sample.html`; Tixora uses its own DynaPuff wordmark and CSS-generated per-category gradient covers (`CategoryCover.jsx`) with faint category emoji, white date badge, and category chip—zero copied logos or photos.
- **Accessibility & Performance:**
  - WCAG AA contrast (`ink` `#16131F` and `mute` `#5F5B72` on white; emerald-700 / amber-400+ink / rose-700 / slate-600 seat badges).
  - Visible `brand` focus rings (`:focus-visible { outline: 2px solid #5B2BE0; outline-offset: 2px; }`), `Escape` / focus-trap on modals, keyboard-operable popovers and menus, labels on every input and icon button, and `prefers-reduced-motion` respected.

### 5.2 Layouts (Desktop & Mobile)
- **Top Bar (Sticky, White, Bottom Border):** Left: text-only `"Tixora"` wordmark in DynaPuff (no icon). Middle: blank. Search pill (~`34rem` wide, moves to a second row on mobile): category `<select>` (`bg-brand-tint text-brand font-bold`), search icon, text input, and filter icon button opening `FilterPopover` (venue, from/to date, min/max price, Clear filters). Right: purple `"Log in"` pill button (logged out) or dark circular `UserMenu` avatar with user initial (logged in: *My bookings*, *Manage events* [admin], *Log out*).
- **Category Tabs (Logged in):** Horizontal `CategoryTabs` row directly under the top bar (`All events`, `Concerts`, `Conferences`, `Sports`, `Theatre`) with a `3px` `brand` underline on the active tab.
- **Home Page (`/`):**
  - *Logged out:* Top bar + white Hero card (headline, short paragraph, `"Log in"` and `"Create an account"` buttons) + FAQ accordion + dark Footer. No event data is fetched or shown (since event endpoints are protected).
  - *Logged in:* Top bar + CategoryTabs + two horizontal CSS scroll-snap `EventCarousel` rows: `"Upcoming events"` (switches to `"Results (n)"` when any filter is active) and `"Selling fast"` (derived client-side: `1 <= seats_available <= 20` and `!has_started`). Under each carousel sit previous/next circle buttons and page dots (hidden when nothing overflows; prev/next disabled at ends). Followed by a single white rounded FAQ container (`<details name="faq">`, first open, 7 items) and the dark Footer.
- **Event Card (`w-72`):** Per-category gradient `CategoryCover` with faint emoji, white date badge, and category chip; title, seats badge + weekday/time, venue with pin icon, lavender INR price pill (`Intl.NumberFormat('en-IN')`, e.g., `₹1,499 per ticket`), and full-width purple `Book` button (disabled/grey with `"Sold out"` or `"Started"` when applicable). Clicking `Book` opens `BookTicketsModal` (`1..seats_available` counter, live total, Cancel + `"Confirm booking"`, inline server errors showing API `code`, and toast on success).
- **Account Bookings (`/account/bookings`):** Left white rounded `AccountSidebar` card (avatar, name, email, *Bookings*, *Manage events* [admin], *Log out*) + main area `"All bookings"` with `StatusPills` (All / Confirmed / Cancelled, active pill uses `brand-tint` + `brand` text) and 2-column `BookingGrid` of white `BookingCard`s. Each card keeps the **Cancel** button when `can_cancel === true` (opening `ConfirmDialog`), a green *Booked* or muted *Cancelled* status, and *"View details"* → opens `TicketStubModal` (notched white stub, dashed divider, `qrcode.react` QR from `booking.id`, total price, booked-at, and **Cancel** + `ConfirmDialog` when `can_cancel === true`; cancelled stubs greyed with `"CANCELLED"` stamp).
- **Admin Events (`/account/admin`):** Same `AccountLayout` with white `Card` surfaces + `AdminEventTable` (Add event, Edit, Delete with `DeleteEventDialog`, Add seats with `AddSeatsModal`) + `EventForm` with client validation and inline server error display (e.g., `EVENT_CODE_EXISTS`).
- **Auth Pages (`/login`, `/register`):** Centered white `Card` on the lavender-to-white page gradient.
- **Mobile (`< 768px`):** Single-column layout; search pill wraps to a second row inside the header; `AccountSidebar` becomes a horizontal tab bar.

### 5.3 Routes
- `/` (`HomePage`), `/login` (`LoginPage`), `/register` (`RegisterPage`), `/account/bookings` (`MyBookingsPage`, `ProtectedRoute`), `/account/admin` (`AdminEventsPage`, `AdminRoute`), `*` (`NotFoundPage`).

### 5.4 Component Inventory & State Flow
- **State:** `AuthContext` holds `{ user, token, login, register, logout, isAdmin }` persisted in `localStorage` (XSS trade-off documented in `README.md`). Custom hooks (`useEvents`, `useBookings`, `useDebounce`) manage API calls, loading skeletons, empty states, and toast notifications.
- **Cold-Start UX:** If an API request takes > 3 seconds on initial load, display a friendly banner: *"Server is waking up — this may take up to a minute on the free tier."*
- **Pure UI Rule:** Components contain zero business logic; status formatting lives in `utils/eventStatus.js` and `utils/format.js`, and capability flags (`has_started`, `is_sold_out`, `can_cancel`) come from the API. The `"Selling fast"` carousel (`1 <= seats_available <= 20` and `!has_started`) is the only client-side derivation. `CancelBookingButton` is shared by `BookingCard` (list view) and `TicketStubModal` (detail view), gated strictly by `can_cancel`. Use conditional rendering rather than combining display classes with the `hidden` attribute.
- **Axios Client (`api/client.js`):** Attaches `Authorization: Bearer <token>` via request interceptor; intercepts `401` responses to clear auth state and redirect to `/login`.

---

## 6. TDD Strategy & Phase Checklist
*(Hat: TDD Coach & QA Lead)*

### 6.1 Strict Red-Green-Refactor Protocol
For **every** behavior:
1. **RED:** Write **one** failing test for **one** behavior. Run `pytest` (or `vitest`), verify it fails for the expected assertion/behavior (never an `ImportError`). **STOP** so the human commits `test: ...`.
2. **GREEN:** Write the **minimal** code to pass. Run the full suite. **STOP** so the human commits `feat: ...`. (Alembic migrations are committed with the model in this step.)
3. **REFACTOR:** Clean up duplication/naming with all tests green. Human commits `refactor: ...`.

### 6.2 Test Pyramid, Fixtures & Clock
- **Unit (`tests/unit/`):** Pure domain logic, validators, `Event.has_started(now)` (no DB).
- **Service (`tests/services/`):** Real Postgres via `TEST_DATABASE_URL`. Because services own `commit()`, `db_session` binds to a `Connection` with an outer transaction and `join_transaction_mode="create_savepoint"`, so `service.commit()` only releases a savepoint and the outer transaction rolls back cleanly after each test.
- **API (`tests/api/`):** FastAPI `TestClient` overriding `get_db` with `db_session`.
- **Schema Setup:** A session-scoped fixture builds the test schema using `alembic upgrade head` against `TEST_DATABASE_URL` (never `Base.metadata.create_all()`). `conftest.py` refuses to run unless the `TEST_DATABASE_URL` database name ends with `_test` (because concurrency tests truncate/clean tables).
- **Concurrency (`tests/concurrency/`):** `concurrent.futures.ThreadPoolExecutor` (>= 10 threads, pool size >= thread count) + `threading.Barrier` repeated over several rounds; tests call the **service layer directly with one fresh `Session` per thread** from an engine pointed at `tixora_test` (never the `get_db` override or the shared savepoint session), asserting on committed counts (`count(confirmed bookings) == initial seats_available`, `final seats_available >= 0`), followed by explicit table cleanup. **Require the red run to be repeated 3 times before committing.**
- **Time Mechanism & Fixtures (`tests/conftest.py`):** Use **one** time mechanism everywhere—injectable `Clock` (`SystemClock` / `FixedClock`), including JWT `exp` generation/verification (no `freezegun`). Core fixtures: `db_session`, `client`, `clock`, `user_factory`, `event_factory`, `user_token`, `admin_token`. Factories and token fixtures are created in the first cycle that needs them (test infrastructure, not separate behaviors).
- **Coverage Target:** `pytest --cov=app --cov-report=term-missing` — **90%+** on `app/services/`.

### 6.3 Phase-by-Phase Red/Green Checklist

**Backend Phases:**
- **Phase 0 (Scaffold, Health, CORS, Early Deploy, Config, DB & Alembic):**
  - 0.1: `chore: scaffold FastAPI app with no routes, config, and pytest layout`
  - 0.2: `test: GET /health returns 200 ok (red is 404, never ImportError)` → `feat: add GET /health endpoint`
  - 0.3: `test: allowed origin receives Access-Control-Allow-Origin header` → `feat: configure CORSMiddleware from ALLOWED_ORIGINS`
  - 0.4: `chore: add GitHub Actions CI running only pytest (no DB yet)`
  - 0.5: `chore: add root render.yaml (rootDir: backend) with plain uvicorn start command and deploy backend`
  - 0.6: `chore: deploy minimal Vite shell on Vercel calling /health to verify CORS end-to-end`
  - 0.7: `test: config normalizes postgresql:// URLs (preserving normalized URLs and query params)` → `feat: normalize postgresql:// scheme in config`
  - 0.8: `test: config normalizes postgres:// URLs (preserving normalized URLs and query params)` → `feat: normalize postgres:// scheme in config`
  - 0.9: `test: db-name guard helper refuses to run unless TEST_DATABASE_URL ends with _test` → `feat: add importable _test database-name guard for conftest`
  - 0.10: `test: get_db session dependency executes SELECT 1 on tixora_test` → `feat: configure SQLAlchemy engine (pool_pre_ping, pool_recycle=300, connect_timeout=15) and get_db`
  - 0.11: `test: alembic upgrade head applies migrations cleanly to test database` → `feat: initialize Alembic environment and base metadata`
  - 0.12: `chore: add alembic upgrade head to Render start command and CI job (with postgres:16 service), and set Neon tixora_prod URL in Render`
- **Phase 1 (Auth):**
  - 1.1: `test: user can register with valid payload and receive 201` → `feat: implement User model, migration, and POST /api/auth/register`
  - 1.2: `test: invalid register payload returns {detail, code} shape with string detail` → `feat: add RequestValidationError handler returning string detail and VALIDATION_ERROR code`
  - 1.3: `test: register normalizes email (trim, lowercase)` → `feat: normalize email in RegisterRequest`
  - 1.4: `test: register rejects invalid email and password under 8 chars with 422 (parametrized)` → `feat: enforce email format and min-length password validation`
  - 1.5: `test: register stores bcrypt-hashed password, never plaintext` → `feat: hash password with configurable BCRYPT_ROUNDS on register`
  - 1.6: `test: reject duplicate email on register with 409 EMAIL_TAKEN` → `feat: enforce unique email check in AuthService`
  - 1.7: `test: registration always assigns user role regardless of input` → `feat: hardcode default user role in AuthService`
  - 1.8: `test: reject password exceeding 72 UTF-8 bytes with 422 VALIDATION_ERROR` → `feat: enforce 72-byte bcrypt password limit in RegisterRequest`
  - 1.9: `test: login returns JWT containing only sub and exp for valid credentials` → `feat: implement bcrypt verification and JWT login using Clock`
  - 1.10: `test: login returns identical 401 INVALID_CREDENTIALS for unknown email and wrong password` → `feat: unify login failure error handling`
  - 1.11: `test: throwaway route with Depends(get_current_user) returns 401 NOT_AUTHENTICATED when token is missing` → `feat: add HTTPBearer(auto_error=False) and get_current_user loading role from DB`
  - 1.12: `test: throwaway route with Depends(get_current_user) returns 401 NOT_AUTHENTICATED when token is malformed or tampered` → `feat: reject invalid JWT signatures with 401 NOT_AUTHENTICATED`
  - 1.13: `test: throwaway route with Depends(get_current_user) returns 401 NOT_AUTHENTICATED when token is expired per Clock` → `feat: verify JWT exp against injected Clock`
  - 1.14: `test: throwaway route with Depends(require_admin) returns 403 FORBIDDEN for non-admin user (no extra API endpoint added)` → `feat: add require_admin dependency`
- **Phase 2 (Events CRUD):**
  - 2.1: `test: admin can create event and receive 201` → `feat: implement Event model, migration, and POST /api/events`
  - 2.2: `test: non-admin receives 403 FORBIDDEN on POST /api/events` → `feat: protect POST /api/events with require_admin`
  - 2.3: `test: create event normalizes event_code to uppercase` → `feat: normalize event_code to uppercase in EventCreate`
  - 2.4: `test: reject invalid create payloads (category, negative price, bad event_code format, empty name or venue) with 422 (parametrized)` → `feat: enforce EventCreate field constraints`
  - 2.5: `test: reject negative seats_available on create with 422 VALIDATION_ERROR` → `feat: enforce non-negative seats_available on create`
  - 2.6: `test: reject duplicate event_code on create with 409 EVENT_CODE_EXISTS` → `feat: enforce unique event_code on create`
  - 2.7: `test: reject creating event with starts_at in the past with 422 VALIDATION_ERROR` → `feat: enforce future starts_at on event creation`
  - 2.8: `test: GET /api/events without token returns 401 NOT_AUTHENTICATED` → `feat: protect GET /api/events with get_current_user`
  - 2.9: `test: GET /api/events excludes past events (inserted via factory)` → `feat: implement upcoming filter in GET /api/events`
  - 2.10: `test: GET /api/events includes sold-out events (characterization, passes on arrival)` *(no `feat:` commit)*
  - 2.11: `test: GET /api/events sorts upcoming events by starts_at ascending` → `feat: sort GET /api/events by starts_at ASC`
  - 2.12: `test: GET /api/events includes derived has_started and is_sold_out flags` → `feat: compute has_started and is_sold_out in EventResponse`
  - 2.13: `test: admin can update all editable event fields without altering seats_available` → `feat: implement PUT /api/events/{id}`
  - 2.14: `test: non-admin receives 403 FORBIDDEN on PUT /api/events/{id}` → `feat: protect PUT /api/events/{id} with require_admin`
  - 2.15: `test: PUT /api/events/{id} on missing event returns 404 NOT_FOUND` → `feat: raise NotFoundError on PUT for missing event`
  - 2.16: `test: PUT /api/events/{id} rejects starts_at in the past with 422 VALIDATION_ERROR` → `feat: enforce future starts_at on event update`
  - 2.17: `test: reject duplicate event_code on update with 409 EVENT_CODE_EXISTS` → `feat: enforce unique event_code on update`
  - 2.18: `test: admin can delete event with no bookings and receive 204` → `feat: implement DELETE /api/events/{id}`
  - 2.19: `test: non-admin receives 403 FORBIDDEN on DELETE /api/events/{id}` → `feat: protect DELETE /api/events/{id} with require_admin`
  - 2.20: `test: DELETE /api/events/{id} on missing event returns 404 NOT_FOUND` → `feat: raise NotFoundError on DELETE for missing event`
  - 2.21: `test: reject deleting event with existing bookings with 409 EVENT_HAS_BOOKINGS` → `feat: block event deletion when bookings exist`
- **Phase 3 (Search):**
  - 3.1: `test: GET /api/events/search without token returns 401 NOT_AUTHENTICATED` → `feat: protect GET /api/events/search with get_current_user`
  - 3.2: `test: GET /api/events/search excludes past events` → `feat: filter search results to upcoming events`
  - 3.3: `test: search events by name query param q` → `feat: add name ILIKE filter q to GET /api/events/search`
  - 3.4: `test: search events by venue query param` → `feat: add venue ILIKE filter to GET /api/events/search`
  - 3.5: `test: search events by category query param` → `feat: add category filter to GET /api/events/search`
  - 3.6: `test: search events by inclusive timezone-aware date_from and date_to` → `feat: add inclusive date range filter to GET /api/events/search`
  - 3.7: `test: search rejects naive date_from/date_to and date_from > date_to with 422 VALIDATION_ERROR` → `feat: enforce timezone-aware and ordered date bounds on search`
  - 3.8: `test: search events by min_price and max_price` → `feat: add price range filter to GET /api/events/search`
  - 3.9: `test: search rejects min_price > max_price with 422 VALIDATION_ERROR` → `feat: enforce price range bounds validation on search`
  - 3.10: `test: search events with multiple combined filters` → `feat: support combinable filters in EventRepository.search`
- **Phase 4 (Booking & Validation — Plain Read-Check-Decrement):**
  - 4.1: `test: user can book tickets and decrement seats_available (plain read-check-decrement; no can_cancel or nested event yet)` → `feat: implement Booking model, migration, and plain read-check-decrement booking`
  - 4.2: `test: booking stores total_price equal to ticket_price multiplied by tickets` → `feat: compute and persist total_price snapshot on booking`
  - 4.3: `test: updating event ticket_price later does not alter existing booking total_price (characterization, passes on arrival)` *(no `feat:` commit)*
  - 4.4: `test: reject invalid ticket counts (2.5, "2", 2.0, true, 0, -1) with 422 VALIDATION_ERROR` → `feat: enforce StrictInt >= 1 on BookRequest`
  - 4.5: `test: booking a non-existent event returns 404 NOT_FOUND` → `feat: raise NotFoundError when booking missing event`
  - 4.6: `test: reject booking when requested tickets exceed seats_available with 409 INSUFFICIENT_SEATS and leave seats unchanged` → `feat: enforce seats_available check without mutating seats on failure`
  - 4.7: `test: reject booking for started event with 409 EVENT_STARTED` → `feat: enforce Event.has_started check using injectable clock`
- **Phase 5 (Add Seats & Booking Concurrency):**
  - 5.1: `test: admin can add seats to an event` → `feat: implement POST /api/events/{id}/add-seats`
  - 5.2: `test: non-admin receives 403 FORBIDDEN on POST /api/events/{id}/add-seats` → `feat: protect add-seats with require_admin`
  - 5.3: `test: add-seats on missing event returns 404 NOT_FOUND` → `feat: raise NotFoundError on add-seats for missing event`
  - 5.4: `test: reject non-int, zero, or negative add-seats counts with 422 VALIDATION_ERROR` → `feat: enforce StrictInt >= 1 on AddSeatsRequest`
  - 5.5: `test: reject zero or negative add-seats counts with 422 VALIDATION_ERROR` (covered by 5.4) — no business maximum; only the PostgreSQL integer storage limit applies
  - 5.6: `test: >= 10 threads with barrier over multiple rounds booking last seats allow exact count and seats >= 0 (red run repeated 3x)` → `feat: switch booking seat decrement to atomic conditional UPDATE`
- **Phase 6 (My Bookings, Cancellation & Cancel Concurrency):**
  - 6.1: `test: GET /api/bookings/me without token returns 401 NOT_AUTHENTICATED` → `feat: protect GET /api/bookings/me with get_current_user`
  - 6.2: `test: GET /api/bookings/me returns only caller bookings` → `feat: implement user-scoped GET /api/bookings/me`
  - 6.3: `test: GET /api/bookings/me orders bookings by booked_at descending and includes cancelled bookings` → `feat: order /bookings/me by booked_at DESC including cancelled`
  - 6.4: `test: GET /api/bookings/me includes nested event summary` → `feat: include nested EventSummary in BookingResponse`
  - 6.5: `test: can_cancel is true for future confirmed booking` → `feat: compute can_cancel=true for future confirmed booking`
  - 6.6: `test: can_cancel is false for cancelled booking` → `feat: compute can_cancel=false when status is cancelled`
  - 6.7: `test: can_cancel is false once event has started` → `feat: compute can_cancel=false when event has started`
  - 6.8: `test: booking owner can cancel confirmed booking before start and restore seats (plain implementation)` → `feat: implement POST /api/bookings/{id}/cancel`
  - 6.9: `test: cancelling non-existent booking returns 404 NOT_FOUND` → `feat: enforce 404 check first in cancel_booking`
  - 6.10: `test: non-owner cancelling booking returns 403 FORBIDDEN` → `feat: enforce owner check in cancel_booking`
  - 6.11: `test: cancelling already-cancelled booking returns 409 BOOKING_ALREADY_CANCELLED` → `feat: enforce confirmed status check in cancel_booking`
  - 6.12: `test: cancelling booking after event start returns 409 EVENT_STARTED` → `feat: enforce event start check in cancel_booking`
  - 6.13: `test: >= 10 threads with barrier cancelling same booking over multiple rounds restore seats once (red run repeated 3x)` → `feat: switch cancel to atomic conditional UPDATE on bookings and atomic seat restore`
- **Phase 7 (Admin Seed):**
  - 7.1: `test: seed_admin script creates admin idempotently` → `feat: add scripts/seed_admin.py`
  - 7.2: `chore: add python -m scripts.seed_admin to Render start command`

**Frontend Phases (Vitest + RTL + MSW, test-first for key components):**
- **Phase F1:** Vite + Tailwind Aurora glass tokens, `GlassCard`, `client.js` (401 interceptor).
- **Phase F2:** `AuthContext` + `LoginPage` + `RegisterPage` + `ProtectedRoute`/`AdminRoute`:
  - `test: ProtectedRoute and AdminRoute redirect unauthorized users` → `feat: implement route guards and AuthContext`
- **Phase F3:** `TopBar`, `SearchBar`, `EventCarousel`, `EventCard`, `HomePage`:
  - `test: SearchBar builds expected query params from filters` → `feat: implement SearchBar and FilterPopover`
  - `test: EventCard disables Book button when sold out or started` → `feat: implement EventCard and EventCarousel`
- **Phase F4:** `TicketCounter`, `BookTicketsModal`, booking flow:
  - `test: TicketCounter enforces 1..seats_available bounds` → `feat: implement TicketCounter and BookTicketsModal`
- **Phase F5:** `MyBookingsPage`, `BookingCard`, `TicketStubModal`:
  - `test: BookingCard renders Cancel button only when can_cancel is true` → `feat: implement BookingCard, TicketStubModal, and CancelBookingButton`
- **Phase F6:** `AdminEventsPage`, `AdminEventTable`, `EventForm`, `AddSeatsModal`, `DeleteEventDialog`, production deploy to Vercel.

---

## 7. Git & AI-Usage Policy
*(Hat: TDD Coach & Technical Writer)*

- **Fresh Repo:** Create a new Git repository after receiving the assessment. The first commit must be dated after the assessment receipt date.
- **Commit Prefixes:** `test:`, `feat:`, `refactor:`, `chore:`, `docs:`. Small, single-purpose commits.
- **Mandatory AI Co-Author Trailer:** Every AI-assisted commit ends with two blank lines and:
  `Co-authored-by: <AI Tool Name> <AI@users.noreply.github.com>`
- **Prompt Archive:** Save complete, unedited AI chat exports for every session used in `prompts/`, using `.md`, `.json`, `.jsonl`, `.txt`, or public share links. Do not summarize or edit history; redact only credentials, personal information, and local paths.
- **README Requirements:** Project overview, local setup for backend and frontend, three-database Neon layout (`tixora_prod`, `tixora_dev`, `tixora_test`), env vars, final screenshots, **My AI Usage** (tools used, how used, and reflection), a test report, live URLs + demo admin credentials if deployed, slow first-request note (Neon + Render cold starts), and key design decisions.
- **Submission:** Commit all work before submission. For GitHub, submit the public repository URL. For a private or local submission, create `git bundle create <full-name>.bundle --all`, verify it with `git bundle verify <full-name>.bundle`, and upload the bundle.

---

## 8. Deployment & Environments
*(Hat: Senior Software Architect)*

- **Backend (Render Native Python via root `render.yaml`):** Root `render.yaml` sets `rootDir: backend` so Render scopes `buildCommand` (`pip install -r requirements.txt`), `startCommand` (initially `uvicorn app.main:app --host 0.0.0.0 --port $PORT` in `0.5`, adding `alembic upgrade head &&` in `0.12`, and `python -m scripts.seed_admin &&` in `7.2` → final `alembic upgrade head && python -m scripts.seed_admin && uvicorn app.main:app --host 0.0.0.0 --port $PORT`), and autodeploy triggers to `backend/` *(per Render Blueprint spec; note that edits outside `backend/` will not trigger backend autodeploys)*. `tixora_prod` URL and production admin credentials live **only** in the Render dashboard. Normalize `DATABASE_URL` and `TEST_DATABASE_URL` (`postgres://` or `postgresql://` → `postgresql+psycopg://`, preserving query params) in `app/core/config.py`. Configure the SQLAlchemy engine with `pool_pre_ping=True`, `pool_recycle=300`, and `connect_timeout=15` (`10–15s`). Perform the early "hello world" deploy (backend `/health` + Vercel Vite shell) in Phase 0 (`0.5`–`0.6`) to verify CORS end-to-end.
- **Database (Neon Free Plan — PostgreSQL 16):** Create the Neon project **`tixora`** on **PostgreSQL 16** (matching GitHub Actions `postgres:16` and local dev) containing three databases: **`tixora_prod`** (Render), **`tixora_dev`** (local), and **`tixora_test`** (`pytest`). Use **direct** connection strings (with `sslmode=require`) for Alembic, tests, local dev, and Render (with a small pool); switch Render to a pooled string only if connection errors appear (and then set `prepare_threshold=None`).
- **Frontend (Vercel):** Root directory `frontend/`, `vercel.json` SPA rewrite (`/* -> /index.html`), `VITE_API_URL` pointing to Render URL.
- **CI (GitHub Actions):** Spins up `postgres:16` service container, runs `alembic upgrade head`, runs `pytest --cov=app --cov-report=term-missing`.

| Variable | Side | Purpose |
|---|---|---|
| `DATABASE_URL` | Backend | Postgres connection string (normalized to `postgresql+psycopg://`) |
| `TEST_DATABASE_URL` | Backend (dev/CI) | Isolated test Postgres DB |
| `JWT_SECRET` | Backend | HS256 signing secret |
| `JWT_ALGORITHM` | Backend | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Backend | Token TTL (e.g., `1440`) |
| `BCRYPT_ROUNDS` | Backend | Bcrypt cost factor (`12` default, `4` in tests) |
| `ALLOWED_ORIGINS` | Backend | Comma-separated CORS origins |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Backend (seed) | Initial admin account for `seed_admin.py` |
| `VITE_API_URL` | Frontend | Backend base URL |

---

## 9. Skill Usage Table
*(Hat: Technical Writer)*

| Skill | Where Applied | Notes / Overrides |
|---|---|---|
| `tdd` | Section 6 (TDD strategy, seams, anti-patterns) | Overridden on refactoring: we include `refactor:` commits in the R-G-R cycle per PDF/Prompt. |
| `python-backend-expert` | Section 4 (Pydantic v2, SQLAlchemy 2.x, Alembic, domain exceptions) | Kept our `app/api/` structure, `Depends()` repo injection, and sync `Session` for thread tests. |
| `security-best-practices` | Section 4.7 (bcrypt, JWT, CORS, UUID primary keys) | Overridden on token storage: Prompt mandates `localStorage` with XSS trade-off documented. |
| `codebase-design` | Section 4.1 (deep modules, seams, concrete repos, no pass-throughs) | Kept `services/`, `repositories/`, `routes/` naming; no `DESIGN-IT-TWICE` sub-agents. |
| `frontend-design` | Section 5.1 (typography discipline, active-voice copy, error/empty states) | Pinned to `tixora-home-sample.html` District-style light UI (Be Vietnam Pro + DynaPuff, lavender wash, purple accent). |
| `vercel-react-best-practices` | Section 5.4 (avoid barrel imports, derive state in render, stable callbacks) | Applied Vite-SPA rules only; ignored Next.js/RSC/SWR rules. |
| `web-design-guidelines` | Section 5.1 & Phase F6 (accessibility, focus rings, reduced motion, contrast) | Used as final UI/a11y review checklist. |

---

## 10. Decisions Log (ADR-Style)
*(Hat: Senior Software Architect & Senior Backend Engineer)*

1. **Registration always creates `user` role:** Prevents privilege escalation; admins are seeded via `scripts/seed_admin.py` from env vars.
2. **`PUT /api/events/{id}` cannot modify `seats_available`:** Isolates seat inventory mutations to `book`, `cancel`, and `add-seats` so concurrent bookings are never overwritten by metadata edits.
3. **Deleting an event with bookings returns `409 EVENT_HAS_BOOKINGS`:** Preserves user booking history and prevents orphaned records; documented in `README.md`.
4. **Creating an event in the past is rejected (`422`):** Prevents unbookable stale events from polluting upcoming listings.
5. **Uniform error shape `{"detail", "code"}`:** Enables deterministic frontend error handling and clean test assertions.
6. **Derived API flags (`has_started`, `is_sold_out`, `can_cancel` + nested event summary):** Keeps business-state derivation on the server and keeps React components dumb.
7. **`GET /api/events` returns upcoming events sorted by `starts_at ASC`:** Matches user mental model for browsing upcoming events.
8. **UTC `timestamptz` and `Decimal` money:** Event ticket prices use `Numeric(10, 2)` and booking totals use `Numeric(20, 2)`; this eliminates floating-point rounding and allows valid ticket-price products.
9. **No event image URL field:** Frontend renders deterministic CSS gradients per category, avoiding broken external URLs and file-upload scope creep.
10. **UUIDv4 primary keys & Sync SQLAlchemy (`psycopg`):** Prevents ID enumeration (`security-best-practices`) and allows clean `ThreadPoolExecutor` concurrency tests without async event-loop conflicts.
11. **Staged concurrency (plain first, atomic after red test):** Phase 4 booking and Phase 6 cancel are implemented plainly first, then upgraded to atomic conditional `UPDATE`s only in Cycles `5.6` and `6.13` after a `threading.Barrier` concurrency test proves the race.
12. **Savepoint test isolation (`join_transaction_mode="create_savepoint"`):** Services own `commit()`, so `db_session` binds to a `Connection` with an outer transaction that rolls back after each test.
13. **Three Neon databases (`tixora_prod`, `tixora_dev`, `tixora_test`) on PostgreSQL 16:** Isolates production, local development, and destructive test runs while keeping PostgreSQL 16 consistent across Neon, CI, and local dev.
14. **Single injected `Clock` (no `freezegun`):** One time abstraction controls both domain checks (`Event.has_started`) and JWT `exp` generation/verification.
15. **`PUT /api/events/{id}` replaces all editable fields:** Enforces full-resource replacement semantics while excluding `seats_available`.
16. **Idempotent `python -m scripts.seed_admin` in Render start command:** Runs on boot in Render so `tixora_prod` DB URL and production admin credentials live exclusively in the Render dashboard and never in local `.env` or agent commands.
17. **Switched from Aurora glass to a District-style light theme:** Replaced dark aurora glassmorphism (`GlassCard`, `backdrop-blur`, Plus Jakarta Sans) with a white/lavender light UI (`Card`, `brand` `#5B2BE0`, Be Vietnam Pro + DynaPuff wordmark, INR formatting) matching `tixora-home-sample.html`.
18. **Seat inventory has no business maximum:** `2,147,483,647` is the PostgreSQL `INTEGER` storage limit for an event's seat count, not a product-imposed cap; add-seats rejects any increment that would overflow it.
19. **Ticket price validation mirrors `Numeric(10, 2)`:** The API accepts `0..99,999,999.99` and rejects larger values with `422 VALIDATION_ERROR` instead of allowing a database overflow to become a `500`.
20. **Approved booking-total precision deviation:** `bookings.total_price` uses `Numeric(20, 2)` instead of `Numeric(10, 2)` so booking totals can exceed the per-ticket price range without overflowing; event ticket prices remain `Numeric(10, 2)`.

---

## 11. Risks & Mitigations
*(Hat: Senior Software Architect)*

| Risk | Mitigation |
|---|---|
| **Overselling / double-cancel under concurrency** | Atomic SQL `UPDATE`s + `CHECK` constraints + `>= 10`-thread `Barrier` tests over multiple rounds. |
| **Render + Neon cold starts (scale-to-zero)** | Neon suspends compute after 5 min of inactivity, stacking with Render's free-tier spin-up; show a non-blocking "Server is waking up..." banner after 3s and document in `README.md`. |
| **Slower tests over remote Neon network** | Keep `BCRYPT_ROUNDS=4` in tests; swapping `TEST_DATABASE_URL` to a local PostgreSQL instance (e.g., via Homebrew) is an allowed dev optimization. |
| **Concurrency-test flakiness** | Use `threading.Barrier`, pool size `>=` thread count, repeat red runs 3× before committing, and assert on committed DB state. |
| **JWT in `localStorage` XSS exposure** | Escape all user content (React default), strict CORS, document trade-off in `README.md`. |
| **TDD process not visible in Git** | Strict STOP-and-commit protocol in `AGENTS.md` enforcing `test:` before `feat:`. |

---

## 12. Definition of Done & Submission Checklist
*(Hat: TDD Coach & QA Lead)*

- [ ] All 11 API endpoints + `/health` implemented via Red-Green-Refactor and passing against real Postgres.
- [ ] Backend service coverage >= 90%; concurrency test passes under `ThreadPoolExecutor`.
- [ ] All frontend routes, Aurora glass UI, mobile responsiveness, and Vitest/MSW tests passing.
- [ ] GitHub Actions CI green on `main`.
- [ ] `README.md` complete (setup, env vars, screenshots, test report, live URLs, admin credentials, design decisions, **My AI Usage**).
- [ ] `prompts/` contains complete, unedited AI session exports.
- [ ] **Fresh Clone Test:** Clone repo to a clean directory, configure `.env` (`tixora_dev`/`tixora_test` only), run `alembic upgrade head`, `python -m scripts.seed_admin`, `pytest`, `uvicorn`, `npm install && npm test && npm run dev`, and verify end-to-end flow.
- [ ] Submit public GitHub link or verified `git bundle` (`git bundle verify <name>.bundle`).

---

## 13. Open Questions & Assumptions
*(Hat: Technical Writer & Senior Software Architect)*

| # | Ambiguity | Assumed Default |
|---|---|---|
| 1 | **Logged-out home page behavior** (PDF marks `GET /api/events` as Protected) | Logged-out visitors see TopBar, Hero ("Log in to browse events"), FAQ, and Footer—no event data until login. |
| 2 | **Primary key type** (PDF says "unique ID") | `UUID` (UUIDv4) for `users`, `events`, and `bookings` to prevent ID enumeration. |
| 3 | **Sync vs Async SQLAlchemy** (`python-backend-expert` uses async; concurrency tests use threads) | Sync SQLAlchemy 2.x (`Session` + `psycopg`) for straightforward `TestClient` and multi-threaded concurrency tests. |
| 4 | **Pagination** (not specified in PDF) | `GET /api/events`, `/search`, and `/bookings/me` return JSON arrays directly (unpaginated for kata scope). |
| 5 | **Event categories** (PDF says "e.g., concert, conference, sports, theatre") | Free-form 1–50 character text in the MVP, trimmed and lowercased on create/update so frontend values remain lowercase; do not silently restrict categories to the examples. |
| 6 | **Search scope** (`GET /api/events/search` past vs upcoming) | Returns upcoming events (`starts_at > now`) by default, consistent with `GET /api/events`. |
| 7 | **Deleting events with only cancelled bookings** | Blocked with `409 EVENT_HAS_BOOKINGS` to preserve user booking history in `/api/bookings/me`. *(Production alternative: soft delete via `deleted_at`.)* |
| 8 | **Admin visibility of past events** | `GET /api/events` returns upcoming events only, so `/account/admin` does not list past events in MVP. |
| 9 | **Normalization of `email` and `event_code`** | `email` trimmed & lowercased; `event_code` trimmed & uppercased (`^[A-Z0-9][A-Z0-9_-]{1,31}$`) before uniqueness checks. |
| 10 | **Password policy & JWT TTL** | Password min 8 chars, max 72 UTF-8 bytes; JWT expires in 24h (`1440` min), no refresh endpoint. |
| 11 | **`render.yaml` `rootDir`** | Root `render.yaml` uses `rootDir: backend`; edits outside `backend/` won't autodeploy backend on Render unless `buildFilter` is added. |
| 12 | **Seat count upper bound** (PostgreSQL `INTEGER`) | The maximum `2,147,483,647` is a database storage limit, not a business cap; create counts and add-seats totals must remain within it. |
