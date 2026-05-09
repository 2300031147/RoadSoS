# RoadSOS — Emergency Response Platform

A mobile-first emergency response tool that uses GPS to instantly surface nearby trauma centres, ambulance services, vehicle rescue units, police stations, and emergency contacts — and lets users trigger an SOS that notifies responders in real time.

## Architecture

```
roadsos/
├── backend/            → Node.js API + Socket.io Server + MySQL + Prisma
├── web-admin/          → React Vite Super Admin Dashboard
├── web-responder/      → React Vite Dashboard for Hospitals & Police
├── mobile/             → React Native Victim SOS App
├── mobile-ambulance/   → React Native Ambulance Driver App
└── docker-compose.yml   → MySQL + Redis containers
```

## Quick Start

### 1. Start Infrastructure (Docker)

```bash
docker compose up -d mysql redis
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env          # edit DATABASE_URL if needed
npx prisma migrate dev        # run migrations
npx prisma generate           # generate client
node prisma/seed.js           # seed test data
npm run dev                   # starts on http://localhost:4000
```

### 3. Web Admin Dashboard

```bash
cd web-admin
npm install
npm run dev                   # starts on http://localhost:5173
```

**Login:** `9999999999` / `admin123`

### 4. Mobile App

```bash
cd mobile
npm install
npx expo start
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login with phone + password |
| GET | `/api/user/profile` | Get user profile |
| PUT | `/api/user/profile` | Update profile + emergency contacts |
| GET | `/api/services/nearby` | Find nearby services (`?lat=&lng=&radius=&type=`) |
| POST | `/api/sos` | Trigger SOS emergency |
| GET | `/api/incidents/:id` | Get incident details |
| GET | `/api/incidents/history` | User's past incidents |
| PATCH | `/api/incidents/:id/status` | Update incident status |
| POST | `/api/incidents/:id/location` | Post responder GPS update |
| GET | `/api/admin/incidents` | All incidents (admin) |
| GET | `/api/admin/services` | All services (admin) |
| POST | `/api/admin/services` | Create service (admin) |
| PUT | `/api/admin/services/:id` | Update service (admin) |
| DELETE | `/api/admin/services/:id` | Delete service (admin) |
| GET | `/api/admin/analytics` | Dashboard analytics (admin) |
| POST | `/api/admin/dispatch` | Manual dispatch (admin) |

## WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `incident:update` | server → client | Incident status changed |
| `incident:new` | server → admin | New incident created |
| `location:update` | server → client | Responder GPS update |
| `responder:update` | server → client | Responder status changed |
| `join:incident` | client → server | Subscribe to incident room |

## Tech Stack

- **Backend:** Node.js, Express, Prisma, MySQL 8, Redis, Socket.io, BullMQ, JWT
- **Web Admin:** React 18, Vite, TailwindCSS, React Query, Recharts, Leaflet.js
- **Mobile:** React Native, Expo (Router), React Query, Expo Location, Socket.io

## Test Credentials

| Role | Phone | Password |
|------|-------|----------|
| Admin | `9999999999` | `admin123` |
| User | `8888888888` | `user123` |

## Seed Data

The seed script populates **16 emergency services** around Hyderabad, including hospitals (Apollo, NIMS, Yashoda, Care, Gandhi), ambulance units, police stations, and rescue units — all with realistic GPS coordinates and phone numbers.
