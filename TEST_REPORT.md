# Test Report — EventPulse Event Ticket Booking System

**Date:** December 10, 2026  
**Result:** **ALL SUITES PASSED (38/38 automated tests + E2E browser verification)**

---

## 1. Backend API Test Suite (`backend/`)

- **Runner:** Vitest `v2.1.9` + Supertest + real persistent SQLite files (temporary per-suite `.sqlite` files on disk, never `:memory:`)
- **Command:** `cd backend && npm run test:coverage`
- **Result:** **4 test files passed, 29 tests passed (0 failed, 0 skipped)** in `10.41s`

### Test Suites Covered
1. `tests/auth.test.ts` (8 tests)
   - User registration (`POST /api/auth/register`), password exclusion from response, JWT issuance
   - Real disk SQLite persistence verified across fresh DB connections
   - Role escalation prevention (ignoring arbitrary `role: "admin"` without valid `ADMIN_INVITE_CODE`)
   - Duplicate email rejection (`409 Conflict`), email/password validation (`400 Bad Request`)
   - User login (`POST /api/auth/login`), wrong password (`401 Unauthorized`), missing fields (`400`)
2. `tests/events.test.ts` (8 tests)
   - Unauthenticated access blocked (`401`) on protected event endpoints
   - Non-admin RBAC enforcement (`403 Forbidden`) on `POST`, `PUT`, and `DELETE /api/events`
   - Event creation (`POST /api/events`) and unique `eventCode` enforcement (`409 Conflict`)
   - Price, seat count, and ISO date validation (`400 Bad Request`)
   - Chronologically sorted upcoming-only listing (`GET /api/events`)
   - Multi-criteria search (`GET /api/events/search`) by `name`, `venue`, `category`, `minPrice`/`maxPrice`, and `startDate`/`endDate`
   - Event update (`PUT /api/events/:id`) preserving self `eventCode` while rejecting collisions, and deletion (`DELETE /api/events/:id`)
3. `tests/bookings.test.ts` (9 tests)
   - Ticket booking (`POST /api/events/:id/book`): atomic seat decrement, `totalPrice` calculation, `confirmed` status, and `bookedAt` timestamp
   - Historical price preservation when event `ticketPrice` changes after booking
   - Rejection of invalid ticket counts (`0`, `-2`, `1.5`, `"two"`, or `> seatsAvailable`) without mutating seats
   - Past/started event booking rejection (`400`)
   - Admin-only `POST /api/events/:id/add-seats` (`403` for non-admin, `400` for invalid counts, `200` on valid restock)
   - User-scoped `GET /api/bookings/me` with joined event metadata
   - Owner-only cancellation (`POST /api/bookings/:id/cancel`): `403` for other users and admins, seat restoration on cancel, `409` on double cancellation, `400` after event start time
4. `tests/edgeCases.test.ts` (4 tests)
   - Malformed JWT token rejection (`401`)
   - `404 Not Found` handling for unknown event/booking IDs
   - Sold-out (`0 seats`) booking block followed by admin restock and fractional currency rounding (`3 * 33.33 = 99.99`)
   - Idempotent database seeding (`seedDatabase`)

### Backend Code Coverage (`v8`)

| File / Module | % Stmts | % Branch | % Funcs | % Lines |
|---|---:|---:|---:|---:|
| **All files** | **92.71** | **85.58** | **97.05** | **92.71** |
| `src/app.ts` | 95.45 | 100.00 | 100.00 | 95.45 |
| `src/config/env.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/db/database.ts` | 94.59 | 87.50 | 100.00 | 94.59 |
| `src/db/seed.ts` | 89.16 | 83.33 | 100.00 | 89.16 |
| `src/domain/errors.ts` | 100.00 | 100.00 | 100.00 | 100.00 |
| `src/domain/validators.ts` | 88.57 | 76.47 | 100.00 | 88.57 |
| `src/middleware/authMiddleware.ts` | 81.81 | 83.33 | 100.00 | 81.81 |
| `src/middleware/errorHandler.ts` | 66.66 | 33.33 | 100.00 | 66.66 |
| `src/repositories/sqliteBookingRepository.ts` | 96.82 | 90.00 | 100.00 | 96.82 |
| `src/repositories/sqliteEventRepository.ts` | 94.73 | 92.00 | 90.90 | 94.73 |
| `src/repositories/sqliteUserRepository.ts` | 87.50 | 100.00 | 80.00 | 87.50 |
| `src/routes/authRoutes.ts` | 100.00 | 75.00 | 100.00 | 100.00 |
| `src/routes/bookingRoutes.ts` | 80.64 | 57.14 | 100.00 | 80.64 |
| `src/routes/eventRoutes.ts` | 93.10 | 79.41 | 100.00 | 93.10 |
| `src/services/authService.ts` | 97.05 | 86.95 | 100.00 | 97.05 |
| `src/services/bookingService.ts` | 96.87 | 95.23 | 100.00 | 96.87 |
| `src/services/eventService.ts` | 94.78 | 90.00 | 100.00 | 94.78 |

---

## 2. Frontend Test Suite (`frontend/`)

- **Runner:** Vitest `v2.1.9` + React Testing Library + `jsdom`
- **Command:** `cd frontend && npm test`
- **Result:** **1 test file passed, 9 tests passed (0 failed, 0 skipped)** in `10.26s`

### Component Tests Covered (`tests/components.test.tsx`)
- `EventCard`: Book button enabled & click callback on available upcoming events; `Rs.` price formatting; Save bookmark & Details modal callbacks; disabled (`Sold Out`) when `seatsAvailable === 0`; disabled (`Event Started`) when `dateTime` is in the past; Admin action buttons (`Add Seats`, `Edit`, `Delete`) shown only for admin users.
- `BookTicketsModal`: Ticket stepper updates quantity and `Rs.` total payable (`Rs. 1,500` → `Rs. 4,500`) and invokes `onConfirm(3)` on submission.
- `BookingCard`: Displays `View E-Ticket` and `Cancel Booking` for confirmed upcoming bookings; hides `Cancel Booking` for cancelled or past-event bookings.
- `TicketPassModal`: Renders printable digital E-Ticket pass with attendee name, `Rs. 3,000` paid, QR verification seal, and `Print / Save Pass` button.
- `AuthPage`: Switches between Sign In and Create Account views and populates demo credentials.

---

## 3. Production Builds & End-to-End Verification

- **Backend TypeScript build (`cd backend && npm run build`):** Passed with exit code `0`.
- **Frontend TypeScript + Vite build (`cd frontend && npm run build`):** Passed with exit code `0` (`dist/assets/index-eoPqfZVM.js`, `dist/assets/index-D0hrtWVD.css`).
- **Live Headless Browser E2E Verification (`http://localhost:5173`):** Passed with `0` console errors and `0` page errors across Sign In, Event Dashboard, `Rs.` Ticket Checkout, My Bookings, Digital E-Ticket Pass, Cancellation, and Admin Operational Dashboard views.

