# CitePlus Rwanda - Quick Start Guide

## Prerequisites
- Docker & Docker Compose

---

## Start Everything with Docker

```bash
# From project root:
docker-compose up -d
```

This will:
1. Start PostgreSQL on port 5437
2. Build and start the backend (auto-pushes schema)
3. Build and start the landing page and dashboard
4. Start Nginx reverse proxy on port 80

---

## Seed the Database (first time)

After containers are running, seed Rwanda tourism data:

```bash
docker exec citeplus-backend node prisma/seed.js
```

Expected output: 5 users, 4 itineraries, 2 bookings, 2 reviews.

---

## Default Credentials

| Role    | Email                        | Password       |
|---------|------------------------------|----------------|
| Admin   | admin@imagerwanda.com        | Admin@123456   |
| Planner | johndoe@citeplus.rw          | Planner@123456 |
| Planner | jane.smith@citeplus.rw       | Planner@123456 |
| User    | robert.wilson@example.com    | User@123456    |
| User    | maria.garcia@example.com     | User@123456    |

---

## URLs

| Service       | URL                        |
|---------------|----------------------------|
| Landing Page  | http://localhost/          |
| Dashboard     | http://localhost/dashboard |
| API           | http://localhost/api/v1    |
| API Docs      | http://localhost/api/docs  |

---

## Local Development (without Docker)

**Backend:**
```bash
cd backend
npm install
# Ensure PostgreSQL is running on localhost:5432
npx prisma db push
npx prisma db seed
npm run dev
```

**Landing Page:**
```bash
cd landing-page
npm install
npm run dev   # Runs on :5173
```

**Dashboard:**
```bash
cd dashboard
npm install
npm run dev   # Runs on :5174
```

---

## Useful Commands

```bash
# View logs
docker-compose logs backend -f
docker-compose logs postgres -f

# Re-seed (resets all data)
docker exec citeplus-backend node prisma/seed.js

# Open Prisma Studio (local dev)
cd backend && npx prisma studio

# Check DB
docker exec citeplus-postgres psql -U postgres -d citeplus -c "SELECT email, role FROM users;"
```
