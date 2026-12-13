# AGENTS.md — Tixora Coding Rules

**Project:** Tixora — a full-stack Event Ticket Booking System (Incubyte TDD Kata).
**Precedence Rule:** `Event Ticket Booking System Incubyte Assessment.pdf` > `ARCHITECTURE.md` > `AGENTS.md` > `.agents/skills/`. If a skill conflicts with `ARCHITECTURE.md`, follow `ARCHITECTURE.md`. Ask before deviating from `ARCHITECTURE.md`, and record any approved deviation in its Decisions Log.
**Full Spec:** See [ARCHITECTURE.md](./ARCHITECTURE.md) for data models, endpoint contracts, error codes, and phase checklists.

## Stack (Fixed)
- **Backend:** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.x (sync `Session` + `psycopg`), Alembic, PostgreSQL, PyJWT, `bcrypt`, `pytest`, `pytest-cov`.
- **Frontend:** React (JSX), Vite, Tailwind CSS, React Router, Axios, `lucide-react`, `qrcode.react`, Vitest, React Testing Library, MSW.
- **No Docker** in development. Use real PostgreSQL (never SQLite or in-memory DB).

## Backend Rules
- **Layering:** `api/routes/` → `services/` → `repositories/` → DB. Inject DB session, repos, `Clock`, and auth via FastAPI `Depends()` in `app/api/deps.py`.
- **Routes:** Parse/validate HTTP input, call service, return Pydantic response. Zero business logic, zero SQL.
- **Services:** Own all business rules, transaction boundaries, and raise `AppError` subclasses. Never raise `HTTPException`.
- **Repositories:** Concrete classes only (no ABCs). Encapsulate SQLAlchemy queries; `flush()`/`refresh()` only, never `commit()`.
- **Money & Time:** Use `Numeric(10, 2)` / `Decimal` for event ticket prices and `Numeric(20, 2)` / `Decimal` for booking totals (never `float`). Use timezone-aware UTC `timestamptz` and one time mechanism—injectable `Clock` everywhere, including JWT expiry (never bare `datetime.now()` and no `freezegun`).
- **Concurrency:** Phase 4 booking and Phase 6 cancel are plain implementations on purpose. Introduce the atomic conditional `UPDATE` only in the cycles where the concurrency test is red (`5.6` booking, `6.13` cancel). Repeat each red run 3 times.
- **Errors:** Always return `{"detail": "...", "code": "STABLE_CODE"}`.

## Design Vocabulary (`codebase-design`)
- Build **deep modules** (small interface, substantial implementation behind it) at clean **seams**.
- Keep our folder/class names (`services/`, `repositories/`, `api/routes/`). Do not create pass-through wrappers or speculative abstractions ("one adapter = concrete class").

## Strict TDD Protocol (STOP-and-Commit)
1. **RED:** Write **one** failing test for **one** behavior. Run tests and confirm it fails for the right reason (not `ImportError`). **STOP** so the human commits `test: <msg>`.
2. **GREEN:** Write the **minimal** code (plus Alembic migration if model changed) to pass. Run the full suite. **STOP** so the human commits `feat: <msg>`.
3. **REFACTOR:** Clean up with all tests green. Human commits `refactor: <msg>`.
- Frontend work is also test-first for the components listed in `ARCHITECTURE.md`.
- The agent never runs `git commit` or `git push`. After each **STOP**, print the suggested commit message including the `Co-authored-by` trailer.
- A test that passes on its first run is committed as `test: ... (characterization, passes on arrival)` with no `feat:` commit. Do not pre-implement behavior (for example `can_cancel` or the nested `event`) before the cycle that tests it.

## Git & AI Transparency
- Small, frequent commits using prefixes: `test:`, `feat:`, `refactor:`, `chore:`, `docs:`.
- Every AI-assisted commit must end with two blank lines followed by:
  `Co-authored-by: <AI Tool Name> <AI@users.noreply.github.com>`
- Create a fresh repository after assessment receipt; the first commit must be dated after the receipt date.
- Keep all work committed before submission. Submit the public GitHub URL, or verify and upload a complete Git bundle.
- Store an unedited export of every assessment AI session in `prompts/`; redact only credentials, personal information, and local paths.
- Include screenshots, backend and frontend setup instructions, test results, and a detailed "My AI Usage" section in `README.md`.

## Frontend Rules & Design Direction
- **District-Style Light UI:** Tokens in `tailwind.config.js` (`brand` `#5B2BE0`, `ink` `#16131F`, `mute` `#5F5B72`, `line` `#E4E1F0`; Be Vietnam Pro + DynaPuff `font-brand`). Use `<Card>` for all card surfaces—no glassmorphism or `backdrop-blur`.
- **Pure UI:** Zero business logic in React components (`"Selling fast"` is the only client-side derivation); use `utils/` for formatting and rely on API-derived flags (`has_started`, `is_sold_out`, `can_cancel`). Use conditional rendering instead of `hidden` + display classes.
- **Accessibility:** WCAG AA contrast, visible `brand` focus rings, keyboard-operable modals/menus/popovers, labels on all inputs/icon buttons, and `prefers-reduced-motion`.
- **Vite SPA:** Ignore Next.js/RSC rules; avoid barrel imports; use Axios `client.js` (Bearer token from `localStorage` + `401` auto-logout).

## Security Rules
- The `tixora_prod` database URL never goes into a local `.env` or any agent-run command; it lives only in the Render dashboard. Tests and migrations run only against `tixora_test` and `tixora_dev`.
- Hash passwords with `bcrypt`; never log secrets, passwords, or JWTs.
- Read all secrets (`JWT_SECRET`, `DATABASE_URL`, admin seed creds) from env vars; commit only `.env.example`.
- `POST /api/auth/register` always creates role `user`. `PUT /api/events/{id}` cannot change `seats_available`.

## Never Do
- Never write a test and its implementation in the same step.
- Never commit unverified code; a `test:` commit must fail for the right reason.
- Never run `git commit` or `git push`.
- Never use `float` for money or SQLite/in-memory DB for tests.
- Never edit or summarize raw chat exports in `prompts/`.
- Never copy logos, brand names, or artist photos from design references.
