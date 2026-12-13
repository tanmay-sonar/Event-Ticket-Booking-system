# Deployment Guide — EventPulse (Render + Vercel + Docker)

This guide covers deploying the **EventPulse** backend API on **Render** (with persistent disk storage for SQLite) and the React SPA frontend on **Vercel**, as well as running both locally with **Docker Compose**.

---

## 1. Backend Deployment on Render

Because the backend persists data to a SQLite file (`node:sqlite`), Render's **Persistent Disk** ensures data survives restarts and redeployments.

1. **Create a New Web Service** in the Render Dashboard and connect your Git repository.
2. Configure the service settings:
   - **Root Directory:** `backend`
   - **Runtime:** Node (`v22+` / `v24`)
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start` (runs `node --no-warnings dist/server.js`)
   - **Health Check Path:** `/health`
3. **Attach a Persistent Disk:**
   - **Mount Path:** `/app/data`
   - **Size:** `1 GB` (minimum)
4. **Configure Environment Variables:**

| Variable | Example / Recommended Value | Notes |
|---|---|---|
| `NODE_ENV` | `production` | Production runtime |
| `PORT` | `4000` | Render sets `PORT` automatically |
| `DATABASE_PATH` | `/app/data/event-booking.db` | Must point inside the Render Persistent Disk |
| `JWT_SECRET` | `<generate-64-char-random-hex>` | Never reuse dev secrets in production |
| `JWT_EXPIRES_IN` | `24h` | JWT expiration window |
| `CORS_ORIGIN` | `https://your-app.vercel.app` | Exact Vercel production origin |
| `ADMIN_INVITE_CODE` | `<private-admin-code>` | Secret code required to register Admin accounts |

5. Deploy and verify:
   - `GET https://<your-render-service>.onrender.com/health` returns `200 OK` (`{"status":"ok",...}`).
   - `GET https://<your-render-service>.onrender.com/api-docs/` serves the interactive Swagger UI.

---

## 2. Frontend Deployment on Vercel

1. **Import Project** in Vercel and connect your Git repository.
2. Configure Project Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Configure Environment Variable:**
   - `VITE_API_URL` = `https://<your-render-service>.onrender.com/api`
4. **SPA Client-Side Routing:**
   - Ensure all non-file routes rewrite to `/index.html` (e.g., via Vercel project rewrite or a `frontend/vercel.json` with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`) so direct reloads on `/bookings` or `/admin/stats` work seamlessly.
5. After Vercel assigns your production URL, update `CORS_ORIGIN` on Render to match your `https://<your-app>.vercel.app` domain and trigger a Render restart.

---

## 3. Local Container Deployment (Docker Compose)

Run the full stack locally with Nginx serving the React build and proxying `/api/`, `/health`, and `/api-docs` to the backend container, while SQLite persists on the `sqlite_data` Docker volume:

```bash
docker compose up --build -d
```

- **Frontend SPA:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000`
- **Swagger Docs:** `http://localhost:4000/api-docs`
- **Stop containers (keeping SQLite volume):** `docker compose down`
- **Stop & wipe SQLite volume:** `docker compose down -v`
