# CitePlus Tourism Platform

Welcome to **CitePlus** — a production-ready web application for facilitating touristic activities and events in Rwanda, built by IMAGE Rwanda.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js 20+ · Express.js 4.21+ · ES Modules |
| Database | PostgreSQL · Prisma ORM (`@prisma/adapter-pg`) |
| Auth | JWT (access + refresh tokens) · bcryptjs |
| Frontend | React 19 · Vite 5 |
| Infrastructure | Docker · Docker Compose · Nginx |
| API Docs | Swagger / OpenAPI 3.0 at `/api/docs` |

---

## Project Structure

```
cite-plus/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Data models
│   │   ├── seed.js             # Database seeder
│   │   └── migrations/         # Migration history
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middlewares/
│   │   ├── validators/
│   │   ├── database/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── landing-page/               # React landing page (port 5173)
├── dashboard/                  # React admin dashboard (port 5174)
├── nginx.conf
├── docker-compose.yml
└── README.md
```

---

## Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Copy and configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# 2. Start all services
docker-compose up -d

# 3. Run database migrations
docker exec citeplus-backend npx prisma migrate deploy

# 4. Seed the database
docker exec citeplus-backend node prisma/seed.js
```

**Service URLs:**
- Landing Page: http://localhost/
- Dashboard: http://localhost/dashboard
- API: http://localhost/api/v1/
- API Docs: http://localhost/api/docs

### Option 2: Local Development

```bash
# Backend
cd backend
npm install
npx prisma migrate dev
node prisma/seed.js   # optional: seed demo data
npm run dev           # http://localhost:3000

# Landing page (separate terminal)
cd landing-page
npm install
npm run dev           # http://localhost:5173

# Dashboard (separate terminal)
cd dashboard
npm install
npm run dev           # http://localhost:5174
```

---

## Database Seeding

The seed script (`backend/prisma/seed.js`) populates the database with demo data for development and testing.

### Run the seeder

```bash
# Local
cd backend
node prisma/seed.js

# Docker
docker exec citeplus-backend node prisma/seed.js

# Via npm script
cd backend
npm run db:seed
```

> **Warning:** The seeder clears all existing data before inserting. Do not run against a production database.

---

### Default Seed Credentials

#### Admin

| Field | Value |
|-------|-------|
| Email | `admin@imagerwanda.com` |
| Password | `Admin@123456` |
| Role | ADMIN |

#### Planners

| Name | Email | Password | Role |
|------|-------|----------|------|
| John Doe | `johndoe@citeplus.rw` | `Planner@123456` | PLANNER |
| Jane Smith | `jane.smith@citeplus.rw` | `Planner@123456` | PLANNER |

#### Regular Users

| Name | Email | Password | Role |
|------|-------|----------|------|
| Robert Wilson | `robert.wilson@example.com` | `User@123456` | USER |
| Maria Garcia | `maria.garcia@example.com` | `User@123456` | USER |

All seed accounts have `isVerified: true` and are immediately usable without email verification.

---

### Seed Data Overview

The seeder also creates:

- **4 itineraries** (Rwanda tourism packages):
  - Volcanoes & Mountain Gorillas — 5 days · $2,500 · HARD
  - Lake Kivu Lakeside Escape — 3 days · $600 · EASY
  - Kigali Cultural & Historical Tour — 2 days · $250 · EASY
  - Coffee & Countryside Rural Immersion — 3 days · $450 · MODERATE
- **2 sample bookings** (one per regular user)
- **2 sample reviews** (one per booking)

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in the values.

### Required

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:password@localhost:5432/citeplus?schema=public
JWT_SECRET_KEY=<strong-random-key-min-32-chars>
FRONTEND_URL=http://localhost:5173
```

### Email (SMTP)

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SENDER_EMAIL=noreply@citeplus.rw
```

### Docker / Production extras

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=<strong-password>
POSTGRES_DB=citeplus
```

Generate a strong JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Core API Endpoints

### Authentication

```
POST   /api/v1/auth/login              Login (returns access + refresh token)
POST   /api/v1/auth/logout             Logout
POST   /api/v1/auth/refresh            Refresh access token
POST   /api/v1/auth/forgot-password    Request password reset email
POST   /api/v1/auth/reset-password     Reset password with token
```

### Users

```
POST   /api/v1/users/register          Register new user
GET    /api/v1/users/me                Get current user profile
PATCH  /api/v1/users/me               Update profile
```

### Itineraries

```
GET    /api/v1/itineraries             List all published itineraries
GET    /api/v1/itineraries/:id         Get itinerary details
POST   /api/v1/itineraries             Create itinerary (PLANNER/ADMIN)
PATCH  /api/v1/itineraries/:id        Update itinerary (owner or ADMIN)
DELETE /api/v1/itineraries/:id        Delete itinerary (owner or ADMIN)
```

### Bookings

```
POST   /api/v1/bookings               Create booking (USER)
GET    /api/v1/bookings/me            Get my bookings
GET    /api/v1/bookings/:id          Get booking details
PATCH  /api/v1/bookings/:id/status   Update booking status (PLANNER/ADMIN)
```

### Reviews

```
POST   /api/v1/reviews               Submit review (USER with confirmed booking)
GET    /api/v1/reviews/itinerary/:id Reviews for an itinerary
```

Full interactive docs: http://localhost:3000/api/docs

---

## Security

- JWT access tokens + refresh token rotation
- Email verification required for new registrations (skipped for seed users)
- bcryptjs password hashing (10 rounds)
- Helmet.js security headers
- CORS with explicit origin allowlist
- Rate limiting: 100 req/15min global, 5 req/15min on auth endpoints
- Input validation with Joi on all endpoints
- Role-based access control: USER · PLANNER · ADMIN

---

## Troubleshooting

**Prisma migration errors:**
```bash
docker exec citeplus-backend npx prisma migrate status
docker exec citeplus-backend npx prisma migrate deploy
```

**Database connection issues:**
```bash
docker-compose logs postgres
# Verify DATABASE_URL in backend/.env matches docker-compose service name
```

**CORS errors:**
```bash
# Ensure FRONTEND_URL in backend/.env matches the origin making requests
docker exec citeplus-backend env | grep FRONTEND_URL
```

**View backend logs:**
```bash
docker-compose logs -f backend
```

---

## License

Developed and maintained by IMAGE Rwanda / CitePlus Team.
