# EventPulse — Event Ticket Booking System

A full-stack **Event Ticket Booking System** built with **Test-Driven Development (TDD)**, **SOLID** architecture, **Node.js + TypeScript + Express + SQLite**, and **React + Vite + Tailwind CSS**.

---

## Table of Contents
- [Features & Business Rules](#features--business-rules)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [Demo Accounts](#demo-accounts)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [Testing & Coverage](#testing--coverage)
- [My AI Usage](#my-ai-usage)

---

## Features & Business Rules

### Authentication & Role-Based Access Control (RBAC)
- JWT-based registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with `bcryptjs` password hashing.
- Protected Event and Booking endpoints validate Bearer JWT tokens.
- Role-based guards separate standard users (`user`) from administrators (`admin`).

### Event Management & Multi-Criteria Search
- Every event stores a unique `id`, unique `eventCode`, `name`, `venue`, `category` (`concert`, `conference`, `sports`, `theatre`), `dateTime`, `ticketPrice`, and `seatsAvailable`.
- **Unique Event Code:** Creating or updating an event with an existing `eventCode` is rejected (`409 Conflict`).
- **Upcoming Events & Search:** `GET /api/events` returns upcoming events sorted chronologically. `GET /api/events/search` filters by `name`, `venue`, `category`, `startDate`–`endDate`, and `minPrice`–`maxPrice`.
- **Admin Controls:** Admins can add, update, delete events, and restock seats via `POST /api/events/:id/add-seats`.

### Ticket Booking & Cancellation
- **Transactional Seat Safety:** Bookings and cancellations execute inside `BEGIN IMMEDIATE` SQLite transactions (`AppDatabase.transaction`) to prevent race conditions.
- **Validation Rules:** Ticket count must be a positive whole number (`>= 1`) not exceeding `seatsAvailable`. Events whose `dateTime` has passed cannot be booked.
- **Price Snapshot:** Each booking records `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPrice` at booking time × `tickets`), `bookedAt`, and `status` (`confirmed` or `cancelled`).
- **Owner-Only Cancellation:** Only the user who created a booking can cancel it, and only before the event starts. Cancelling marks the booking `cancelled`, restores its tickets to `seatsAvailable`, and cannot be performed twice.

### Modern React + Tailwind SPA
- Crisp editorial Box-Office UI with warm paper surfaces, tear-off date blocks, category visual themes, and all pricing in **Indian Rupees (`Rs.`)**.
- Responsive Sign In / Registration experience with quick demo credential buttons and sample ticket preview.
- Upcoming Events Dashboard with category pill tabs, **Saved Watchlist** bookmarking, sorting (`Soonest Date`, `Price Low → High`, `Price High → Low`, `Most Seats`), and multi-criteria search/filters (name/code, venue, `Min/Max Rs.`, date range).
- **Event Detail Modal** with full event description, copyable event code, capacity status, and direct booking CTA.
- Interactive Box-Office Checkout modal with quick-pick ticket chips (`1`, `2`, `4`, `6`), itemized `Rs.` breakdown, and automatic **Sold Out** / **Event Started** button disabling.
- **My Bookings** view with status filter tabs (`All`, `Upcoming`, `Cancelled`), search, cancellation before showtime, and a printable perforated **Digital E-Ticket Pass** with QR verification seal.
- **Admin Console & Inventory Strip** displaying live capacity, low-stock, and sold-out alerts alongside event CRUD and quick seat restocking (`+10`, `+25`, `+50`, `+100` presets).

---

## Architecture & Tech Stack

- **Backend (`backend/`):** Node.js, TypeScript, Express 4, SQLite (`node:sqlite` persistent disk `.db` with WAL mode & foreign keys), `jsonwebtoken`, `bcryptjs`, Vitest, Supertest.
- **Frontend (`frontend/`):** React 19, TypeScript, React Router v7, Tailwind CSS v4, Lucide Icons, Vite 6, Vitest, React Testing Library.
- **SOLID Design Highlights:**
  - **Dependency Inversion:** Services (`AuthService`, `EventService`, `BookingService`) depend on repository interfaces (`IUserRepository`, `IEventRepository`, `IBookingRepository`, `ITransactionRunner`) rather than concrete SQLite classes.
  - **Single Responsibility:** Route handlers manage HTTP transport, services enforce domain rules, repositories handle SQL persistence, and `domain/validators.ts` centralizes shared validation.
  - **Explicit Domain Errors:** Custom `AppError` subclasses (`ValidationError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`) map cleanly to HTTP status codes in `errorHandler`.

---

## Getting Started (Local Setup)

### Prerequisites
- **Node.js** v22.16+ or v24+ (uses built-in `node:sqlite` for zero-compilation persistent SQLite storage)
- **npm** v10+

### 1. Backend Setup
```bash
cd backend
npm install
```

Optional: create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

Start the backend API server (automatically initializes `./data/event-booking.db` and seeds demo data on first run):
```bash
npm run dev
```
The API runs at `http://localhost:4000`.

### 2. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
The SPA runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:4000`.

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
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`, optional `adminCode`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |
| `GET` | `/api/events` | Protected | List all upcoming events (Admins can pass `?includePast=true`) |
| `GET` | `/api/events/search` | Protected | Search by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats (`{ "seats": 50 }`) to an event |
| `POST` | `/api/events/:id/book` | Protected | Book tickets (`{ "tickets": 2 }`) for an upcoming event |
| `GET` | `/api/bookings/me` | Protected | View logged-in user's bookings with event metadata |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed booking before the event starts |

---

## Screenshots

### Authentication (Sign In & Registration)
![Auth Login](docs/screenshots/01-auth-login.png)

### Upcoming Events Dashboard & Search Filters
![Events Dashboard](docs/screenshots/02-events-dashboard.png)

### Ticket Booking Modal
![Book Tickets Modal](docs/screenshots/03-book-tickets-modal.png)

### My Bookings & Cancellation
![My Bookings](docs/screenshots/04-my-bookings.png)

### Printable Digital E-Ticket Pass
![E-Ticket Pass](docs/screenshots/06-e-ticket-pass.png)

### Admin Dashboard & Inventory Controls
![Admin Dashboard](docs/screenshots/05-admin-dashboard.png)

---

## Testing & Coverage

Run the backend test suite with coverage:
```bash
cd backend
npm run test:coverage
```

Run the frontend component tests:
```bash
cd frontend
npm test
```

Full results and per-file coverage metrics are documented in [TEST_REPORT.md](TEST_REPORT.md).

---

## My AI Usage

### AI Tools Used
- **Antigravity (powered by Google Gemini)** inside the workspace IDE.

### How I Used AI
1. **Requirements Analysis & Architecture Design:** Used Antigravity to break down the kata requirements into a SOLID layered architecture (`routes -> services -> repositories -> database`) with strict interface boundaries (`IUserRepository`, `IEventRepository`, `IBookingRepository`, `ITransactionRunner`) and explicit domain error types.
2. **TDD Red-Green-Refactor Workflow:** Followed an explicit test-first cadence across backend features—writing failing integration test suites (`tests/auth.test.ts`, `tests/events.test.ts`, `tests/bookings.test.ts`) first (`[RED]`), implementing minimal passing services/repositories (`[GREEN]`), and refactoring shared validation and transactional seat updates (`[REFACTOR]`).
3. **Frontend Implementation & Testing:** Used AI assistance to scaffold the React + Tailwind CSS v4 component hierarchy, modals, and React Testing Library tests, then verified live UI interactions and visual layout using headless Chrome screenshots.
4. **Debugging Environment & Edge Cases:** When `better-sqlite3` failed to compile due to missing Windows C++ Build Tools on Node.js v24, switched to Node's built-in `node:sqlite` (`DatabaseSync`) wrapped in `AppDatabase` with real disk-file persistence and `BEGIN IMMEDIATE` transactions. Also caught and fixed a missing favicon 404 and logout route state reset after inspecting live browser test screenshots.

### Reflection on AI Impact
Using AI in a structured TDD loop accelerated boilerplate and test authoring significantly while keeping correctness anchored by real assertions and disk-backed integration tests. Reviewing AI-generated code and verifying every endpoint, edge case, and UI screen in a real browser caught subtle UX issues (such as toast stacking and URL route persistence across sign-out) before final delivery.

