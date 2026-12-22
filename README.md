# EyeROV Equipment Tracker

A full-stack real-time equipment monitoring and inventory management application built for remotely operated underwater robotic (ROV) systems. Operators can create, view, edit, filter, sort, delete, and update the operational status of subsea equipment through a versioned REST API backed by MongoDB, while **every connected browser tab synchronizes instantaneously over Socket.IO without page refreshes**.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Docker Setup](#docker-setup)
- [Database Seeding](#database-seeding)
- [REST API Documentation](#rest-api-documentation)
- [WebSocket Events Documentation](#websocket-events-documentation)
- [Real-Time Synchronization Demo](#real-time-synchronization-demo)
- [Running Tests](#running-tests)
- [Design Decisions & Trade-Offs](#design-decisions--trade-offs)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)

---

## Project Overview

EyeROV Equipment Tracker provides marine robotics teams with a single source of truth for hardware assets such as underwater cameras, vectored thrusters, multibeam sonars, CTD sensors, controllers, fiber-optic tethers, and subsea battery packs.

## Problem Statement

Underwater inspection operations involve multiple engineers and operators monitoring the readiness of modular ROV hardware simultaneously. Tracking asset availability in static spreadsheets or polling-based tools introduces stale status data, duplicate entries, and operational delays. This application solves that by combining a validated MongoDB-backed REST API with authenticated WebSocket event broadcasting so status changes propagate across all open dashboards immediately.

---

## Key Features

- **Real-Time Multi-Tab Synchronization (Socket.IO):** Status updates, creations, edits, and deletions propagate immediately to all connected clients without polling or manual page refreshes.
- **Automatic Reconnection & State Recovery:** Displays a `Live`, `Reconnecting`, or `Disconnected` badge and automatically re-fetches the authoritative inventory snapshot upon reconnection to recover missed events.
- **Complete Equipment CRUD:** Add, view detailed metadata, edit, delete (with confirmation dialog), and change operational status inline from the inventory table.
- **Live Monitoring Dashboard:** Five KPI summary cards (`Total`, `Active`, `Inactive`, `Under Maintenance`, `Faulty`), an interactive status distribution donut chart, last-updated timestamp, and recent activity feed.
- **Search, Filter & Sort:** Case-insensitive search by name, filter by equipment type and status, and sort by name or last updated timestamp.
- **JWT Authentication & Security:** Registration, login, logout, bcrypt password hashing, protected REST endpoints, protected frontend routes, Socket.IO handshake JWT validation, Helmet headers, CORS controls, and auth rate limiting.
- **Marine Engineering UI:** Responsive navy, ocean blue, and teal dashboard supporting desktop, tablet, and mobile layouts with persistent light/dark mode and accessible toast notifications.
- **Containerization Ready:** Multi-stage frontend Dockerfile with Nginx reverse proxy, backend Dockerfile with health check, MongoDB container with persistent volume, and `docker-compose.yml`.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, JavaScript (ESM), Tailwind CSS 3, React Router 6, Recharts, Lucide React, Socket.IO Client 4 |
| **Backend** | Node.js (≥20), Express 4, Socket.IO 4, Zod validation, Helmet, CORS, Express Rate Limit, Morgan |
| **Database** | MongoDB 8, Mongoose 8 |
| **Authentication** | JSON Web Tokens (JWT), bcrypt |
| **Testing** | Vitest, Supertest, Socket.IO Client |
| **Containerization** | Docker, Docker Compose, Nginx |

---

## Architecture Overview

```mermaid
flowchart LR
    A["Browser Tab A\n(React + Vite)"] -->|REST /api/v1| C["Express API\n(JWT + Zod + Services)"]
    B["Browser Tab B\n(React + Vite)"] -->|REST /api/v1| C
    C -->|CRUD & Indexes| D[("MongoDB\n(Equipment, Users, ActivityLog)")]
    C -->|Emit After DB Write| E["Socket.IO Server\n(JWT Handshake Auth)"]
    E -->|equipment:* events| A
    E -->|equipment:* events| B
```

### Real-Time Mutation Flow

1. Client sends a validated REST request (`POST`, `PUT`, `PATCH`, or `DELETE`) with a Bearer JWT.
2. Backend validates input and persists the change to MongoDB.
3. Backend records an `ActivityLog` entry and recalculates aggregate equipment statistics.
4. Backend broadcasts the corresponding Socket.IO event (`equipment:created`, `equipment:updated`, `equipment:statusChanged`, or `equipment:deleted`).
5. Every connected client updates its React state deterministically (deduplicating by `_id`), refreshes dashboard KPIs/charts, appends to the activity feed, and displays a toast notification.

---

## Project Structure

```text
eyerov-equipment-tracker/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/          # ProtectedRoute
│   │   │   ├── dashboard/     # StatCards, StatusChart, ActivityFeed
│   │   │   ├── equipment/     # Toolbar, Table, Form/Detail/Delete modals, StatusBadge
│   │   │   ├── layout/        # AppShell, Sidebar, Topbar
│   │   │   └── ui/            # ConnectionBadge, EmptyState, Spinner, ToastContainer
│   │   ├── context/           # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/             # useEquipmentRealtime (Socket.IO lifecycle & sync)
│   │   ├── pages/             # LoginPage, RegisterPage, WorkspacePage
│   │   ├── services/          # api, authService, equipmentService, socketService
│   │   ├── utils/             # constants, formatters
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/            # env, db
│   │   ├── controllers/       # authController, equipmentController, healthController
│   │   ├── middleware/        # auth, validate (Zod), rateLimiter, errorHandler
│   │   ├── models/            # User, Equipment, ActivityLog
│   │   ├── routes/            # index, authRoutes, equipmentRoutes, healthRoutes
│   │   ├── services/          # authService, equipmentService, activityService
│   │   ├── sockets/           # Socket.IO setup, JWT handshake auth, event emitters
│   │   ├── utils/             # AppError, constants, response, seed
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/                 # auth.test.js, equipment.test.js, realtime.test.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── vitest.config.js
│   └── package.json
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Prerequisites

For **local development**:
- Node.js `>= 20.x`
- npm `>= 10.x`
- MongoDB `>= 6.x` running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

For **Docker deployment**:
- Docker Desktop / Docker Engine with Docker Compose v2

---

## Local Development Setup

### 1. Clone the repository

```bash
git clone https://github.com/narasapuvishnu/Equipment-Tracker.git
cd Equipment-Tracker
```

### 2. Configure environment variables

Copy the example environment file to `backend/.env` (and update `JWT_SECRET` for production):

```bash
cp .env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example backend\.env
```

### 3. Install dependencies

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 4. Seed realistic demo data (optional, idempotent)

```bash
cd backend
npm run seed
```

Running `npm run seed` multiple times safely skips existing records.

### 5. Run backend and frontend

In terminal 1:

```bash
cd backend
npm run dev
```

In terminal 2:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser. The Vite dev server proxies `/api` and `/socket.io` traffic to `http://localhost:5000`.

### Default Seeded Demo Account

| Field | Value |
| --- | --- |
| Email | `operator@eyerov.com` |
| Password | `ChangeMe123!` |

*(Configurable via `SEED_USER_EMAIL` and `SEED_USER_PASSWORD` in `.env`.)*

---

## Environment Variables

See [.env.example](.env.example) for the complete template.

| Variable | Default (dev) | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | `5000` | Backend HTTP & Socket.IO server port |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/eyerov_equipment_tracker` | MongoDB connection string |
| `JWT_SECRET` | *(required in production)* | Signing secret for JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | Token expiry duration |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowed CORS origins |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limiter window in milliseconds (15 min) |
| `RATE_LIMIT_AUTH_MAX` | `30` | Max auth requests per window per IP |
| `RATE_LIMIT_API_MAX` | `300` | Max general API requests per window per IP |
| `VITE_API_URL` | `/api/v1` | Optional override for frontend API base URL |
| `VITE_SOCKET_URL` | `""` (same origin) | Optional override for frontend Socket.IO URL |

Never commit `.env` files or secrets to Git.

---

## Docker Setup

1. Copy `.env.example` to `.env` in the repository root and set strong values for `JWT_SECRET` and `MONGO_ROOT_PASSWORD`:

```bash
cp .env.example .env
```

2. Build and start MongoDB, Backend, and Frontend:

```bash
docker compose up --build
```

3. Access the application:
   - Frontend: `http://localhost:3000`
   - Backend API health check: `http://localhost:5000/api/v1/health`

4. Seed demo data inside the running backend container:

```bash
docker compose exec backend npm run seed
```

MongoDB data persists in the named Docker volume `eyerov_mongo_data`.

---

## Database Seeding

The idempotent seed script (`backend/src/utils/seed.js`) creates:
- 1 demo operator account (`operator@eyerov.com` by default)
- 12 realistic underwater robotics equipment items across all types (`Underwater Camera`, `Thruster`, `Sensor`, `Controller`, `Battery`, `Sonar`, `Communication Module`, `Other`) and all statuses (`Active`, `Inactive`, `Under Maintenance`, `Faulty`).

Run repeatedly with no duplicates:

```bash
cd backend
npm run seed
```

---

## REST API Documentation

Base URL: `/api/v1`

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Equipment retrieved successfully.",
  "data": { ... },
  "meta": { ... }
}
```

### Health & Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | API and MongoDB connection health check |
| `POST` | `/api/v1/auth/register` | Public | Create operator account and return JWT |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT |
| `POST` | `/api/v1/auth/logout` | Bearer | Stateless logout acknowledgement |
| `GET` | `/api/v1/auth/me` | Bearer | Return authenticated user profile |

### Equipment Endpoints (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/equipment` | List equipment with query filters (`search`, `type`, `status`, `sortBy`, `order`), plus `meta.stats` and `meta.recentActivity` |
| `GET` | `/api/v1/equipment/:id` | Get single equipment item by MongoDB ObjectId |
| `POST` | `/api/v1/equipment` | Create equipment and emit `equipment:created` |
| `PUT` | `/api/v1/equipment/:id` | Edit equipment fields and emit `equipment:updated` (or `equipment:statusChanged` if status changed) |
| `PATCH` | `/api/v1/equipment/:id/status` | Update status only and emit `equipment:statusChanged` |
| `DELETE` | `/api/v1/equipment/:id` | Delete equipment and emit `equipment:deleted` |
| `GET` | `/api/v1/equipment/activity/recent` | Fetch recent equipment activity logs (`?limit=50`) |

---

## WebSocket Events Documentation

Socket.IO authenticates every client handshake using `auth.token` (or the `Authorization: Bearer <token>` header). Unauthenticated connections are rejected.

| Event | Trigger | Payload Highlights |
| --- | --- | --- |
| `equipment:created` | After `POST /api/v1/equipment` succeeds | `{ equipment, activity, stats, timestamp }` |
| `equipment:updated` | After `PUT /api/v1/equipment/:id` updates metadata | `{ equipment, activity, stats, timestamp }` |
| `equipment:statusChanged` | After `PATCH /api/v1/equipment/:id/status` or status change via `PUT` | `{ equipment, previousStatus, newStatus, activity, stats, timestamp }` |
| `equipment:deleted` | After `DELETE /api/v1/equipment/:id` succeeds | `{ equipmentId, equipmentName, activity, stats, timestamp }` |

---

## Real-Time Synchronization Demo

1. Start MongoDB, the backend server, and the frontend dev server.
2. Open `http://localhost:5173` in **Browser Tab 1** and sign in (`operator@eyerov.com` / `ChangeMe123!`).
3. Confirm the top bar shows the **Live** connection badge.
4. Open `http://localhost:5173` in **Browser Tab 2** (side-by-side). It will authenticate automatically using the stored session and show **Live**.
5. In **Tab 1**, change any item's status directly from the inline dropdown (e.g., `TUNA-HD Bow Camera 01` from `Active` → `Under Maintenance`).
6. Observe **Tab 2** update immediately — table row status badge, KPI summary cards, status distribution donut chart, recent activity feed, and toast notification all update without refreshing the page.
7. Refresh **Tab 2** to confirm persistence from MongoDB.

---

## Running Tests

### Backend Automated Suite (Vitest + Supertest + Socket.IO Client)

Ensure MongoDB is running locally, then run:

```bash
cd backend
npm test
```

The suite covers:
- Health endpoint and MongoDB connection state
- User registration, duplicate email rejection (`409`), login success/failure, password hash omission
- Protected route enforcement (`401` on missing/invalid JWT)
- Equipment CRUD lifecycle (`POST`, `GET`, `PUT`, `PATCH /status`, `DELETE`)
- Search, type/status filtering, and sorting
- Input validation and malformed MongoDB ObjectId handling (`400`)
- Socket.IO handshake authentication rejection
- Multi-client real-time broadcasting of all four events (`created`, `updated`, `statusChanged`, `deleted`)
- Reconnection state recovery via authoritative REST sync

### Frontend Production Build

```bash
cd frontend
npm run build
```

---

## Design Decisions & Trade-Offs

- **Single Shared Inventory Model:** All authenticated operators collaborate on the same fleet inventory, matching the assignment requirement while keeping role logic clean and extensible.
- **Same-Origin Proxy Pattern:** Using Vite's dev proxy and Nginx's reverse proxy in Docker avoids CORS friction and lets the frontend keep `VITE_API_URL=/api/v1` and `VITE_SOCKET_URL=""` by default.
- **Emit-After-Persist:** Socket.IO events are emitted strictly *after* MongoDB writes succeed, ensuring connected clients never display uncommitted state.
- **Payload-Included Stats & Activity:** Broadcasting updated `stats` and `activity` inside each Socket.IO payload avoids follow-up HTTP round-trips on every update while maintaining an authoritative REST re-sync on reconnect.
- **Persistent Workspace Layout:** A single `WorkspacePage` shell keeps the Socket.IO connection mounted across Dashboard, Equipment Inventory, and Activity Log views to prevent unnecessary reconnect churn.

---

## Known Limitations & Future Improvements

- **Local Docker Verification:** `Dockerfile`s, `nginx.conf`, `.dockerignore` files, and `docker-compose.yml` are included and configured with health checks, though Docker Engine was not installed in the build environment to execute `docker compose up --build` locally.
- **Role-Based Access Control (RBAC):** User roles (`operator`, `admin`) exist in the schema, and future work can restrict deletions or user management to admins.
- **Pagination & Bulk Operations:** Server-side cursor pagination and CSV export can be added for very large fleet inventories.
- **Refresh Token Rotation:** Moving from a single JWT to short-lived access tokens with `HttpOnly` refresh cookies would further harden production deployments.
