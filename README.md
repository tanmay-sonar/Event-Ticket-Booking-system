# EventPulse — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Test-Driven Development (TDD)**, **SOLID** architecture, **Node.js + TypeScript + Express + SQLite**, and **React + Vite + Tailwind CSS**.

---

## Table of Contents
- [Features & Business Rules](#features--business-rules)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [Docker & Deployment](#docker--deployment)
- [Demo Accounts](#demo-accounts)
- [API Reference](#api-reference)
- [Testing & Coverage](#testing--coverage)
- [My AI Usage](#my-ai-usage)

---

## Features & Business Rules

### Authentication, Security & RBAC
- JWT-based registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing.
- Protected Event, Booking, and Admin endpoints validate Bearer JWT tokens; expired/invalid tokens return `401` and automatically redirect the SPA back to Sign In with a **Session expired** banner.
- Hardened with **Helmet**, **CORS**, **express-rate-limit** (stricter limits on `/api/auth`), **Morgan** HTTP request logging, and **Zod** field-level request validation.

### Event Management, Search & Pagination
- Every event stores a unique `id`, unique `eventCode`, `name`, `description`, `venue`, `category` (`concert`, `conference`, `sports`, `theatre`), `dateTime`, `ticketPrice`, and `seatsAvailable`.
- **Unique Event Code:** Creating or updating an event with an existing `eventCode` is rejected (`409 Conflict`).
- **Upcoming Events, Search & Pagination:** `GET /api/events` and `GET /api/events/search` support `page`, `limit` (max 100), `sortBy`, `sortOrder`, and filters (`name`, `venue`, `category`, `startDate`–`endDate`, `minPrice`–`maxPrice`).
- **Admin Controls & Analytics:** Admins can add, update, delete events, restock seats via `POST /api/events/:id/add-seats`, and view confirmed booking/revenue analytics via `GET /api/admin/stats` and the `/admin/stats` Analytics page.
- **Interactive API Docs:** OpenAPI 3.0.3 specification and Swagger UI served at `/api-docs` (and `/api-docs/swagger.json`).

### Ticket Booking & Cancellation
- **Atomic Seat Safety:** Bookings execute inside `BEGIN IMMEDIATE` SQLite transactions (`AppDatabase.transaction`) using an atomic `UPDATE ... WHERE seats_available >= tickets` guard so concurrent bookings never oversell the last seat.
- **Validation Rules:** Ticket count must be a whole number `>= 1` not exceeding `seatsAvailable`. Past events cannot be booked.
- **Price Snapshot:** Each booking records `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPrice` at booking time × `tickets`), `bookedAt`, and `status` (`confirmed` or `cancelled`).
- **Owner-Only Cancellation:** Only the booking owner can cancel before the event starts. Cancelling prompts a confirmation dialog in the UI, marks the booking `cancelled`, restores seats, and rejects duplicate cancellations (`409`).

### React + Tailwind SPA
- Clean dark cinema UI (`Space Grotesk`, `Inter`, `JetBrains Mono`) with a single `rose` accent palette, neutral `#09090D` / `#13131A` surfaces, bespoke category vector artwork, and all pricing in **Indian Rupees (`Rs.`)**.
- Featured Spotlight carousel banner, horizontal category/saved filters, sort selector, Event Detail modal, Box-Office Checkout modal (`1`, `2`, `4`, `6` quick picks), disabled **Sold Out** / **Event Started** buttons, **My Bookings** with confirmation-gated cancellation, printable **Digital E-Ticket Pass** with QR seal, and an Admin-only **Analytics** page with a seats-sold bar chart.

---

## Architecture & Tech Stack

- **Backend (`backend/`):** Node.js 24, TypeScript, Express 4, SQLite (`node:sqlite` persistent disk `.db` with WAL mode & foreign keys), Zod, Helmet, CORS, `express-rate-limit`, Morgan, `swagger-ui-express`, `jsonwebtoken`, `bcryptjs`, Vitest, Supertest.
- **Frontend (`frontend/`):** React 19, TypeScript, React Router v7, Tailwind CSS v4, Lucide Icons, Vite 6, Vitest, React Testing Library.
- **SOLID Layering:** `routes -> controllers -> services -> repositories -> database`, with explicit interfaces (`IUserRepository`, `IEventRepository`, `IBookingRepository`, `ITransactionRunner`) and typed `AppError` subclasses.

---

## Getting Started (Local Setup)

### Prerequisites
- **Node.js** v22.16+ or v24+
- **npm** v10+

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # optional; sensible local defaults are provided
npm run dev
```
The API runs at `http://localhost:4000` (Swagger UI at `http://localhost:4000/api-docs`, health check at `http://localhost:4000/health`).

### 2. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The SPA runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:4000`.

---

## Docker & Deployment

Run locally with Docker Compose (persisting SQLite on the `sqlite_data` volume):
```bash
docker compose up --build -d
```

For production deployment instructions on **Render** (backend + persistent disk) and **Vercel** (frontend SPA), see [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Demo Accounts

The backend automatically seeds two accounts and 7 sample events on first startup (also runnable via `cd backend && npm run seed`):

| Role | Email | Password |
|---|---|---|
| **Standard User** | `alex@eventpulse.com` | `User@123` |
| **Admin User** | `admin@eventpulse.com` | `Admin@123` |

To register a new Admin account via `POST /api/auth/register` or the UI checkbox, use the default `ADMIN_INVITE_CODE`: `EVENTHUB-ADMIN-2026`.

---

## API Reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Service health check |
| `GET` | `/api-docs` | Public | Interactive Swagger UI (spec at `/api-docs/swagger.json`) |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`, optional `adminCode`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |
| `GET` | `/api/events` | Protected | List upcoming events (supports `page`, `limit`, `sortBy`, `sortOrder`, `?includePast=true` for Admin) |
| `GET` | `/api/events/search` | Protected | Search by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats (`{ "seats": 50 }`) to an event |
| `POST` | `/api/events/:id/book` | Protected | Book tickets (`{ "tickets": 2 }`) for an upcoming event |
| `GET` | `/api/bookings/me` | Protected | View logged-in user's paginated bookings with event metadata |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed booking before the event starts |
| `GET` | `/api/admin/stats` | Admin | Confirmed booking count, total revenue (`Rs.`), and seats sold per event |

---

## Testing & Coverage

- **Backend:** **75 / 75 tests passed** across 12 test files (**94.02% statements**, **96.87% functions**, **94.02% lines**)
  ```bash
  cd backend && npm run lint && npm run test:coverage
  ```
- **Frontend:** **27 / 27 tests passed** across 5 test files
  ```bash
  cd frontend && npm run lint && npm test
  ```

Full test breakdown and per-module coverage metrics are documented in [TEST_REPORT.md](TEST_REPORT.md).

---

## My AI Usage

### AI Tools Used
- **Antigravity (Google Gemini)** and **Kiro** inside the workspace IDE.

### How I Used AI
1. **Architecture & TDD Scaffolding:** Used AI assistants to design the SOLID layered backend (`routes -> controllers -> services -> repositories -> SQLite`) and write test-first suites (`[RED]` -> `[GREEN]` -> `[REFACTOR]`) covering authentication, event CRUD, search, pagination, atomic seat reservations, Zod validation, Swagger OpenAPI docs, and security middleware.
2. **Frontend Engineering & Refinements:** Collaborated with AI to build the React + Tailwind SPA, iterate on visual direction (switching to a solid dark cinema layout with `Rs.` pricing, single `rose` accent, cancel confirmation modal, Admin Analytics page, and 401 session-expired handling), and write 27 React Testing Library tests.
3. **Debugging & Verification:** Used AI to troubleshoot native `better-sqlite3` build errors on Windows/Node 24 (migrating cleanly to Node's built-in `node:sqlite`), fix CSS stacking-context issues on modals, and verify end-to-end flows in headless Chrome.

### Reflection on AI Impact
- `[EDIT ME]` *Write 2–3 sentences in your own words reflecting on how using AI tools helped or challenged your workflow, what you reviewed/corrected yourself, and what you learned during this kata.*
