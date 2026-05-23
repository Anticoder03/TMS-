# Manufacturing Transport & Logistics Management System (TMS)

A full-stack **MERN** application for manufacturing companies to manage fleet, drivers, shipments, warehouse dispatch, fuel, maintenance, and live vehicle tracking.

This project uses **only free, self-hosted tools** — no paid APIs (Twilio, Google Maps, or Cloudinary). Maps use **Leaflet + OpenStreetMap**; file uploads are stored **locally** on the server.

---

## Table of contents

1. [What this system does](#what-this-system-does)
2. [Tech stack](#tech-stack)
3. [Prerequisites](#prerequisites)
4. [Installation & run guide](#installation--run-guide)
5. [Demo login accounts](#demo-login-accounts)
6. [How the system works](#how-the-system-works)
7. [User roles & permissions](#user-roles--permissions)
8. [Project structure](#project-structure)
9. [Environment variables](#environment-variables)
10. [API overview](#api-overview)
11. [Troubleshooting](#troubleshooting)

---

## What this system does

| Module | Purpose |
|--------|---------|
| **Dashboard** | KPIs (deliveries, vehicles, delays, fuel cost), charts, recent dispatches |
| **Vehicles** | Fleet registry (truck, van, container, etc.), status, GPS location |
| **Drivers** | Licenses, assignments, ratings, trip history |
| **Shipments** | Orders from pickup to delivery, invoices, proof of delivery |
| **Live tracking** | Map view with vehicle markers (OpenStreetMap) + GPS simulation |
| **Routes** | Route planning with distance/fuel/toll estimates |
| **Maintenance** | Service logs, reminders, insurance alerts (cron jobs) |
| **Fuel** | Fuel entries, mileage, cost analytics |
| **Warehouse** | Dispatch scheduling (warehouse → transit → delivery) |
| **Reports** | Delivery, fuel, driver, and expense reports (JSON/CSV/PDF) |
| **Notifications** | In-app (Socket.io) + optional email |

---

## Tech stack

| Layer | Technologies |
|-------|----------------|
| **Frontend** | React 18, Vite, Redux Toolkit, React Router, Tailwind CSS, Framer Motion, Recharts, Leaflet, Socket.io-client, React Hook Form |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Socket.io, Multer (local uploads), Nodemailer (optional email), node-cron |
| **Maps** | Leaflet.js + OpenStreetMap tiles (free) |
| **Optional** | Redis (caching), Docker |

---

## Prerequisites

Install these before running the project:

| Tool | Version | Purpose |
|------|---------|---------|
| [Node.js](https://nodejs.org/) | 18 or higher | Run frontend & backend |
| [MongoDB](https://www.mongodb.com/try/download/community) | 6+ | Database |

**MongoDB must be running** before you start the backend.

### Check installations

```bash
node -v
npm -v
mongosh --version
```

### Start MongoDB (Windows)

- If installed as a service: it usually starts automatically.
- Or run: `net start MongoDB`
- Or open **MongoDB Compass** and connect to `mongodb://localhost:27017`

---

## Installation & run guide

### Step 1 — Clone or open the project

```bash
cd "D:\web dev\internship-proj"
```

### Step 2 — Install dependencies

**Option A — install everything from root:**

```bash
npm install
npm run install:all
```

**Option B — install separately:**

```bash
cd backend
npm install

cd ../frontend
npm install
```

### Step 3 — Configure environment

Copy example env files (if you have not already):

```bash
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

Edit `backend\.env` if needed:

- `MONGODB_URI` — default `mongodb://localhost:27017/manufacturing_tms` is fine for local dev
- `JWT_SECRET` and `JWT_REFRESH_SECRET` — change to long random strings for production
- `SMTP_*` — **optional**; leave `SMTP_USER` empty to skip real emails (alerts still appear in the app)

`frontend\.env` defaults:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### Step 4 — Seed demo data

With MongoDB running:

```bash
cd backend
npm run seed
```

You should see: `Seed completed!` and demo account emails printed.

### Step 5 — Start the application

**Terminal 1 — Backend (port 5000):**

```bash
cd backend
npm run dev
```

Wait for:

```
MongoDB Connected: localhost
TMS Server running on port 5000
```

**Terminal 2 — Frontend (port 5173):**

```bash
cd frontend
npm run dev
```

Open in browser: **http://localhost:5173**

### Step 6 — Log in

Use any [demo account](#demo-login-accounts) below (e.g. `admin@tms.com` / `Admin@123`).

---

## Demo login accounts

| Role | Email | Password | What they can do |
|------|-------|----------|------------------|
| Super Admin | `admin@tms.com` | `Admin@123` | Full access to all modules |
| Transport Manager | `manager@tms.com` | `Manager@123` | Fleet, shipments, reports, maintenance |
| Dispatcher | `dispatcher@tms.com` | `Dispatch@123` | Assign shipments, routes, warehouse |
| Driver | `driver@tms.com` | `Driver@123` | View assigned shipments, tracking, fuel |
| Client | `client@tms.com` | `Client@123` | Create/track own shipments |

---

## How the system works

### High-level architecture

```
┌─────────────┐     HTTP (REST)      ┌─────────────┐     Mongoose     ┌──────────┐
│   React     │ ◄──────────────────► │   Express   │ ◄──────────────► │ MongoDB  │
│  (Vite)     │     WebSocket        │   (Node)    │                  │          │
└─────────────┘ ◄──────────────────► └─────────────┘                  └──────────┘
       │              Socket.io              │
       │                                     ├── JWT auth middleware
       │                                     ├── Role-based routes
       │                                     ├── Cron (maintenance, delays)
       │                                     └── Local uploads (Multer)
```

1. **User logs in** → backend validates email/password (bcrypt), returns JWT access + refresh tokens.
2. **Frontend** stores tokens in `localStorage` and sends `Authorization: Bearer <token>` on every API call.
3. **Protected routes** on both frontend (sidebar by role) and backend (`protect` + `authorize` middleware) enforce access.
4. **Real-time updates** — Socket.io pushes shipment changes, tracking updates, and notifications to connected clients.
5. **File uploads** (vehicle images, proof of delivery) are saved under `backend/uploads/` and served at `/uploads/...`.

### Authentication flow

```
Login → POST /api/auth/login
      → Receive accessToken + refreshToken + user object
      → Redux stores user; axios attaches token to requests
      → If access token expires → POST /api/auth/refresh with refreshToken
      → Logout clears localStorage and cookies
```

### Shipment lifecycle

```
pending → scheduled → dispatched → in_transit → delivered
                              ↘ delayed / cancelled
```

- **Client** or **dispatcher** creates a shipment.
- **Dispatcher/manager** assigns driver + vehicle → status `scheduled`.
- **Warehouse** dispatch marks loading → `dispatched`.
- **Tracking** updates move vehicle on map → `in_transit`.
- **Driver** uploads proof of delivery → `delivered`.
- **Cron job** (every 15 min) marks overdue shipments as `delayed`.

### Live tracking (no Google Maps)

- Uses **Leaflet** with free **OpenStreetMap** tiles.
- Vehicle coordinates are stored in MongoDB (`currentLocation.coordinates`: `[longitude, latitude]`).
- **Simulate GPS** button calls `POST /api/tracking/simulate/:vehicleId` to nudge position for demos.
- In production you would connect a real GPS device to the same `POST /api/tracking/update` endpoint.

### Notifications

| Channel | How it works |
|---------|----------------|
| **In-app** | Saved in MongoDB; pushed instantly via Socket.io to the user’s room |
| **Email** | Optional via Nodemailer — only if `SMTP_USER` and `SMTP_PASS` are set; otherwise logged to console |

### Scheduled jobs (cron)

| Schedule | Task |
|----------|------|
| Daily 8:00 AM | Maintenance due reminders |
| Every 15 minutes | Mark overdue shipments as delayed |
| Monthly | Insurance expiry alerts |

### AI-style analytics (built-in, no external API)

Rule-based helpers in `backend/services/aiService.js`:

- Delivery delay probability
- Fuel efficiency suggestions
- Driver behavior score
- Route distance/fuel/toll estimates

---

## User roles & permissions

| Page | Super Admin | Manager | Dispatcher | Driver | Warehouse | Client |
|------|:-----------:|:-------:|:----------:|:------:|:---------:|:------:|
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Vehicles | ✓ | ✓ | ✓ | — | — | — |
| Drivers | ✓ | ✓ | ✓ | — | — | — |
| Shipments | ✓ | ✓ | ✓ | ✓* | ✓ | ✓* |
| Tracking | ✓ | ✓ | ✓ | ✓ | — | ✓ |
| Routes | ✓ | ✓ | ✓ | — | — | — |
| Maintenance | ✓ | ✓ | — | — | — | — |
| Fuel | ✓ | ✓ | — | ✓ | — | — |
| Warehouse | ✓ | ✓ | ✓ | — | ✓ | — |
| Reports | ✓ | ✓ | — | — | — | — |
| Settings | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

\*Driver sees assigned shipments only; client sees own shipments only.

---

## Project structure

```
internship-proj/
├── backend/
│   ├── config/           # MongoDB, Redis (optional)
│   ├── controllers/      # Business logic per module
│   ├── cron/             # Scheduled tasks
│   ├── middleware/       # auth, upload, errors
│   ├── models/           # Mongoose schemas
│   ├── routes/           # API route definitions
│   ├── services/         # email, notifications, AI, reports
│   ├── sockets/          # Socket.io setup
│   ├── uploads/          # Local file storage (images, POD)
│   ├── utils/            # helpers, seed script
│   └── server.js         # App entry point
├── frontend/
│   └── src/
│       ├── components/   # UI (map, tables, modals)
│       ├── layouts/      # Sidebar, navbar
│       ├── pages/        # One page per module
│       ├── services/     # axios API, socket client
│       └── store/        # Redux (auth, dashboard, notifications)
├── docker-compose.yml    # Optional: MongoDB + Redis + apps
└── README.md
```

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Access token signing key |
| `JWT_REFRESH_SECRET` | Yes | Refresh token signing key |
| `PORT` | No | Default `5000` |
| `CLIENT_URL` | No | Frontend URL for CORS (`http://localhost:5173`) |
| `SMTP_*` | No | Email; leave `SMTP_USER` empty to disable |
| `REDIS_URL` | No | Uncomment to enable API caching |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base (`http://localhost:5000/api`) |
| `VITE_SOCKET_URL` | Socket.io server (`http://localhost:5000`) |

---

## API overview

Base URL: `http://localhost:5000/api`

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `POST /auth/login` | Login |
| `POST /auth/register` | Register (client role) |
| `GET /dashboard` | Dashboard KPIs (auth required) |
| `/vehicles` | CRUD fleet |
| `/drivers` | Driver management |
| `/shipments` | Shipment lifecycle |
| `/tracking/live` | Live vehicle positions |
| `/routes` | Route management |
| `/maintenance` | Maintenance logs |
| `/fuel` | Fuel logs & analytics |
| `/warehouse` | Dispatch operations |
| `/notifications` | User notifications |
| `/reports/*` | Export reports |

All protected routes need header: `Authorization: Bearer <accessToken>`.

---

## Docker (optional)

Runs MongoDB, Redis, backend, and frontend together:

```bash
docker-compose up -d
```

Frontend: http://localhost:5173  
Backend: http://localhost:5000/api  

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `MongoDB connection failed` | Start MongoDB service; check `MONGODB_URI` in `.env` |
| `Port 5000 already in use` | Stop other process or set `PORT=5001` in `.env` |
| Login returns 401 | Run `npm run seed` in `backend` to recreate demo users |
| Blank map | Check browser console; ensure internet access for OSM tiles |
| Email not sending | Expected if SMTP is empty — use in-app notifications instead |
| CORS errors | Ensure `CLIENT_URL` in backend `.env` matches frontend URL |
| Frontend cannot reach API | Confirm backend is running; check `VITE_API_URL` |

### Re-seed database

```bash
cd backend
npm run seed
```

This **deletes** existing users, vehicles, drivers, and shipments and recreates demo data.

---

## Production checklist

- [ ] Set strong `JWT_SECRET` and `JWT_REFRESH_SECRET`
- [ ] Use MongoDB Atlas or a secured MongoDB instance
- [ ] Set `NODE_ENV=production`
- [ ] Build frontend: `cd frontend && npm run build`
- [ ] Serve frontend static files + proxy API (nginx or similar)
- [ ] Configure SMTP for password-reset emails
- [ ] Back up `backend/uploads/` if using file uploads

---

## License

This project is licensed under the [MIT License](LICENSE).
