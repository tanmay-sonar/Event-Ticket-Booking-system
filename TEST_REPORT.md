# Test Report — EventPulse Event Ticket Booking System

**Date:** December 13, 2026  
**Result:** **ALL SUITES PASSED (102 / 102 automated tests)**

---

## 1. Backend API Test Suite (`backend/`)

- **Runner:** Vitest `v2.1.9` + Supertest + real persistent SQLite files on disk (temporary per-suite `.sqlite` files, never `:memory:`)
- **Command:** `cd backend && npm run lint && npm run test:coverage && npm run build`
- **Result:** **12 test files passed, 75 tests passed (0 failed, 0 skipped)**

### Backend Test Suites Covered
1. `tests/auth.test.ts` (8 tests) — registration, login, duplicate email `409`, validation `400`, wrong password `401`, role-escalation guard, SQLite disk persistence
2. `tests/events.test.ts` (8 tests) — JWT `401` guard, admin RBAC `403`, event CRUD, unique `eventCode` on create & update, upcoming sorting, multi-criteria search
3. `tests/bookings.test.ts` (9 tests) — atomic booking, price snapshot preservation, invalid ticket rejection, past event block, admin `add-seats`, owner-only cancellation, double-cancel `409`, seat restoration
4. `tests/edgeCases.test.ts` (5 tests) — malformed JWT `401`, expired JWT `401`, unknown IDs `404`, sold-out restock & decimal rounding, idempotent seed
5. `tests/concurrency.test.ts` (3 tests) — parallel booking race-condition safety (`seatsAvailable >= 0` atomic SQL update)
6. `tests/pagination.test.ts` (7 tests) — `page`, `limit` (max 100), `totalPages`, `sortBy`/`sortOrder` on `/api/events`, `/api/events/search`, `/api/bookings/me`
7. `tests/zod.test.ts` (11 tests) — Zod schema validation returning `400` with field-level `fields` error maps across all endpoints
8. `tests/adminStats.test.ts` (6 tests) — `GET /api/admin/stats` (`401`, `403`, zero state, confirmed-only totals & revenue, cancelled exclusion, multi-booking aggregation)
9. `tests/swagger.test.ts` (4 tests) — `GET /api-docs/`, `GET /api-docs/swagger.json` listing all endpoints and `bearerAuth` security scheme
10. `tests/security.test.ts` (5 tests) — Helmet security headers (`X-Content-Type-Options`, `X-Frame-Options`, no `X-Powered-By`), `/health`, auth rate limiting (`429`)
11. `tests/logging.test.ts` (2 tests) — Morgan HTTP request logging integration
12. `tests/architecture.test.ts` (7 tests) — Controllers/routes architectural layering checks

### Backend Code Coverage (`v8`)

| File / Module | % Stmts | % Branch | % Funcs | % Lines |
|---|---:|---:|---:|---:|
| **All files** | **94.02** | **81.78** | **96.87** | **94.02** |
| `src/app.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/config/env.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/controllers/` | 91.90 | 75.92 | 100.00 | 91.90 |
| `src/db/database.ts` | 90.24 | 80.00 | 100.00 | 90.24 |
| `src/db/seed.ts` | 90.37 | 83.33 | 100.00 | 90.37 |
| `src/docs/openapi.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/domain/` | 90.19 | 76.66 | 100.00 | 90.19 |
| `src/middleware/` | 75.58 | 76.92 | 83.33 | 75.58 |
| `src/repositories/` | 94.11 | 89.13 | 91.66 | 94.11 |
| `src/routes/` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/schemas/index.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/services/` | 93.17 | 80.41 | 100.00 | 93.17 |

---

## 2. Frontend Test Suite (`frontend/`)

- **Runner:** Vitest `v2.1.9` + React Testing Library + `jsdom`
- **Command:** `cd frontend && npm run lint && npm test && npm run build`
- **Result:** **5 test files passed, 27 tests passed (0 failed, 0 skipped)**

### Frontend Test Suites Covered
1. `tests/components.test.tsx` (9 tests) — `EventCard` (`Book`, `Sold Out`, `Event Started`, `Rs.` formatting, bookmark/details, admin actions), `BookTicketsModal`, `BookingCard`, `TicketPassModal`, `AuthPage`
2. `tests/auth401.test.tsx` (6 tests) — `apiClient.setOnUnauthorized` callback firing on protected `401`, ignored on `/auth/login` & `/auth/register`, `AuthContext` logout wiring, `"Session expired"` alert banner
3. `tests/cancelConfirm.test.tsx` (1 test) — Confirmation dialog (`Keep Booking` / `Confirm Cancellation`) required before `cancelBooking` executes
4. `tests/adminStatsPage.test.tsx` (3 tests) — Non-admin redirect from `/admin/stats`, admin loading skeleton, `Rs.` metrics & seats-sold bar chart, error retry flow
5. `tests/pagesAndModals.test.tsx` (8 tests) — `MyBookingsPage` empty state & filters/E-ticket, `EventFilters`, `AdminEventModal`, `AddSeatsModal`, `EventsDashboardPage` search & booking flow, `AuthPage` server error alert, `Navbar` sign-out & protected route redirect

---

## 3. Lint & Production Builds

- **Backend `npm run lint` (`tsc --noEmit`) & `npm run build` (`tsc`):** Passed (`exit code 0`).
- **Frontend `npm run lint` (`tsc --noEmit`) & `npm run build` (`tsc -b && vite build`):** Passed (`exit code 0`).
