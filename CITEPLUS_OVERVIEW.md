# CitePlus — Discover Rwanda. Booked With Confidence.

> **Powered by IMAGE Rwanda.** Rwanda's modern tourism marketplace — built to connect travelers with vetted local planners and authentic experiences across the Land of a Thousand Hills.

---

## What is CitePlus?

CitePlus is an end-to-end **tourism platform** that brings together everything a traveler needs to plan, book, and live a Rwandan adventure — and everything a local planner or operator needs to run their business online.

In one place, CitePlus offers:

- A polished public website where travelers **discover** itineraries, sites, and experiences.
- A secure **booking and account system** with email verification, profile management, and saved trips.
- A professional **planner & admin dashboard** for itinerary management, booking operations, and platform oversight.
- A robust **REST API backend** powering both surfaces with JWT-based authentication and role-based access control.

---

## Who It's For

| Role | What they do on CitePlus |
| --- | --- |
| **Travelers** | Browse itineraries, book experiences, manage their account, leave reviews. |
| **Local Planners** | Create and publish itineraries, manage activities, accept and fulfill bookings. |
| **Administrators** | Approve planner applications, oversee users, monitor platform health, and curate content. |

A single platform — three carefully designed experiences.

---

## Highlights for Travelers

### Discover Rwanda Without the Guesswork
- **Curated itineraries** — handpicked, multi-day journeys built by local experts (gorilla trekking, Lake Kivu escapes, Kigali cultural tours, and more).
- **Beautiful landing experience** — a magazine-grade homepage featuring hero stories, testimonials, top experiences, and FAQs.
- **Rich detail pages** — every itinerary lists activities, difficulty, duration, what's included, and pricing.
- **About & Contact pages** — easy access to the people behind the platform.

### Book in Confidence
- **Full account system** — sign up, verify email, recover password, manage your profile.
- **Personal trip area** — view bookings, saved itineraries, notifications, and account details.
- **Booking lifecycle** — track each booking as it moves through `PENDING → CONFIRMED → COMPLETED`, with cancellation support.
- **Become a Planner** — travelers passionate about Rwanda can apply to become verified local planners directly from the site.

---

## Highlights for Planners

### Run Your Tourism Business Online
- **Dedicated dashboard** at `/dashboard/` — separate from the public site, designed for daily operational work.
- **Itinerary management** — draft, publish, archive, and update tour packages with images and media.
- **Activity catalog** — build a reusable library of activities (hikes, boat rides, cultural visits) and assign them to itineraries.
- **Booking management** — confirm, cancel, and track customer bookings in real time.
- **Profile & branding** — keep your operator profile up to date.

---

## Highlights for Administrators

### Oversee the Marketplace
- **At-a-glance KPIs** — dashboard home shows users, itineraries, bookings, and revenue trends.
- **Custom-built charts** — KPI cards, donut charts, area charts, and bar lists rendered in pure SVG for performance.
- **Planner application review** — vet applicants through `PENDING → APPROVED / REJECTED` with full audit context.
- **User management** — grant roles, deactivate accounts, and keep the community trustworthy.
- **Bookings oversight** — intervene where needed across every active reservation.

---

## Under the Hood

CitePlus is a modern, production-ready three-tier architecture:

```
┌──────────────────────┐    ┌──────────────────────┐    ┌──────────────────────┐
│   Landing Page       │    │   Dashboard          │    │   Backend API        │
│   Preact + Vite      │    │   React 19 + Vite    │    │   Node + Express     │
│   Travelers & Auth   │    │   Planners & Admins  │    │   Prisma + Postgres  │
└──────────┬───────────┘    └──────────┬───────────┘    └──────────┬───────────┘
           │                           │                            │
           └───────────── Nginx reverse proxy ───────────────────────┘
                        (clean routing, single domain)
```

### Frontends
- **Landing Page** — Preact + Vite, SCSS Modules, Montserrat typography. Lean, fast-loading public surface.
- **Dashboard** — React 19 + Vite. Sidebar/navbar layout with charts, tables, and management workflows.

### Backend
- **Node 20 + Express** with a clean modular route structure (`/api/v1/*`).
- **PostgreSQL** via **Prisma ORM** — type-safe data access and migration-driven schema.
- **JWT authentication** — separate access & refresh tokens, role-scoped routes.
- **Security stack** — Helmet (HTTP hardening), bcryptjs (password hashing), rate limiting, CORS.
- **Swagger / OpenAPI** — self-documenting REST API.
- **Email delivery** — Nodemailer (SMTP) for verification, password reset, and transactional emails.

### Domain Model (selected)
- **Roles:** `USER`, `PLANNER`, `ADMIN`
- **Booking status:** `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`
- **Itinerary status:** `DRAFT`, `PUBLISHED`, `ARCHIVED`, `CANCELLED`
- **Difficulty:** `EASY`, `MODERATE`, `HARD`, `EXPERT`
- **Planner applications:** `PENDING`, `APPROVED`, `REJECTED`

---

## API Surface

The backend exposes a focused, role-aware REST API:

| Group | Purpose |
| --- | --- |
| **Auth & Users** | Register, login, verify email, reset password, manage profile |
| **Itineraries** | CRUD, publish/archive, search & filter, reviews |
| **Activities** | Manage building blocks of tours |
| **Bookings** | Create, list, update status, cancel |
| **Planner Applications** | Submit & review applications |
| **Admin** | Privileged platform operations |

Every endpoint is documented in Swagger and protected by role-based middleware.

---

## Brand & Design Language

- **Primary brand color:** Teal-green `#12a6a6`
- **Accent color:** Warm orange `#f08700`
- **Typeface:** Montserrat (with Poppins fallback)
- **Visual identity:** Warm, editorial, "discover Rwanda" — large imagery, generous spacing, clear typography hierarchy.
- **Auth pages:** Split-screen brand panel + form layout, with cinematic Rwandan hero photography and subtle dark shadow overlays for readability.

---

## Why CitePlus

- **Built for Rwanda, by people who know it.** Designed around the realities of Rwandan tourism — gorilla permits, Lake Kivu, cultural villages, Akagera safaris.
- **A single platform for the whole journey.** Marketing site, booking, account management, planner operations, and admin oversight — no third-party stitching.
- **Production-grade foundation.** JWT auth, Postgres, Prisma, rate limiting, HTTPS-ready, Swagger-documented.
- **Modular & extensible.** Two independent frontends share the same API — add a native mobile app or a partner widget without rebuilding the core.
- **Designed to scale.** Role-based access control, audited booking states, and content lifecycle (draft → published → archived) ready for thousands of itineraries and bookings.

---

## At a Glance

| | |
| --- | --- |
| **Apps** | Public landing site • Admin/Planner dashboard • REST API |
| **Stack** | Preact, React 19, Node 20, Express, Prisma, PostgreSQL |
| **Auth** | JWT (access + refresh), email verification, role-based access |
| **Roles** | Traveler · Planner · Admin |
| **Status** | Production-ready foundation, actively evolving |

---

## Get In Touch

Have a question, a partnership idea, or want a guided demo of the platform? Reach out through the **Contact** page on the CitePlus landing site — we'd love to show you Rwanda, the CitePlus way.

> **CitePlus** — *Plan Your Perfect Rwandan Adventure.*
