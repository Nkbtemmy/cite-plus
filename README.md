# CitePlus Tourism Platform

Welcome to the upgraded **CitePlus Platform** - A modern, production-ready web application for facilitating touristic activities and events in Rwanda!

> ⚠️ **Production Status**: This application has been hardened for production deployment. See [PRODUCTION_DEPLOYMENT.md](./PRODUCTION_DEPLOYMENT.md) and [SECURITY.md](./SECURITY.md) for deployment instructions and security details.

## 🚀 Key Features & Upgrades

### 1. Modernized Backend (`/backend`)
*   **Stack**: Node.js 20+ with native ES Modules, Express.js 4.21+
*   **Security**: Helmet, CORS (explicit origin), Rate limiting, Input validation (Joi)
*   **Database**: Firebase Firestore with Admin SDK v13, atomic transactions for data integrity
*   **Authentication**: JWT tokens with email verification, bcryptjs password hashing
*   **API Documentation**: Swagger/OpenAPI 3.0 at `/api/docs`
*   **Logging**: Structured logging with configurable levels
*   **Features**: Tourism activities with capacity management, user subscriptions, email notifications

### 2. Landing Page (`/landing-page`)
*   **Stack**: React 19, Vite 5.4, Lucide React icons
*   **Performance**: Fast build times, optimized bundle size
*   **Features**: Activity browsing, user registration/login, responsive design

### 3. Admin Dashboard (`/dashboard`)
*   **Stack**: React 19, Vite, React Router v7
*   **Features**: Activity management, user management, subscription tracking
*   **Route**: Accessible at `/dashboard`

### 4. Infrastructure & Deployment
*   **Containerization**: Docker + Alpine base images for minimal footprint
*   **Orchestration**: Docker Compose with health checks, resource limits
*   **Reverse Proxy**: Nginx with HTTPS support (Let's Encrypt ready)
*   **Security**: CORS validation, rate limiting, Helmet headers, input validation

---

## 🔒 Production-Ready Security Features

✅ **Authentication & Authorization**
- JWT tokens with configurable expiration
- Email verification required before login
- Password complexity: 12+ chars (uppercase, lowercase, number)
- Role-based access control (user, creator, admin)

✅ **API Security**
- Rate limiting: 100 req/15min (global), 5 req/15min (auth endpoints)
- Input validation on all endpoints (Joi schemas)
- Request size limit: 1MB
- CORS with explicit origin validation
- Helmet.js security headers

✅ **Network Security**
- HTTPS/TLS configuration ready
- HTTP → HTTPS redirect
- Helmet CSP, X-Frame-Options, X-Content-Type-Options

✅ **Data Protection**
- Atomic Firestore transactions for capacity checks
- Sanitization utilities for NoSQL injection prevention
- Structured logging without sensitive data
- Environment-based configuration (no hardcoded secrets)

See [SECURITY.md](./SECURITY.md) for detailed security documentation.

---

## 🛠 Quick Start

### Option 1: Docker (Production-Ready)

**Prerequisites**: Docker and Docker Compose

```bash
# Clone and navigate to project
cd cite-plus

# Configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your Firebase credentials and JWT secret

# Build and start services
docker-compose build
docker-compose up -d

# Verify services
docker-compose ps
docker-compose logs -f backend
```

**Access**:
- Landing Page: http://localhost/
- API Docs: http://localhost/api/docs
- Dashboard: http://localhost/dashboard
- API: http://localhost/api/v1/...

### Option 2: Local Development

**Backend**:
```bash
cd backend
npm install
npm run dev  # Starts on http://localhost:3000
```

**Landing Page**:
```bash
cd landing-page
npm install
npm run dev  # Starts on http://localhost:5173
```

**Dashboard**:
```bash
cd dashboard
npm install
npm run dev  # Starts on http://localhost:5174
```

---

## 📚 Core API Endpoints

### Authentication
- `POST /api/v1/user/signup` - Register new user
- `POST /api/v1/user/login` - Login user (requires email verification)
- `POST /api/v1/user/logout` - Logout user
- `PUT /api/v1/user/email-verification/:token` - Verify email
- `POST /api/v1/user/forgot-password` - Request password reset
- `PUT /api/v1/user/reset-password/:token` - Reset password

### Activities (Tourism)
- `GET /api/v1/activities` - List all activities
- `GET /api/v1/activities/:id` - Get activity details
- `POST /api/v1/activities` - Create activity (creator/admin only)
- `PATCH /api/v1/activities/:id` - Update activity (owner only)
- `DELETE /api/v1/activities/:id` - Delete activity (owner only)
- `POST /api/v1/activities/:id/subscribe` - Subscribe to activity
- `DELETE /api/v1/activities/:id/unsubscribe` - Cancel subscription

Full API documentation available at `/api/docs` when backend is running.

---

## 🚀 Production Deployment

See [PRODUCTION_DEPLOYMENT.md](./PRODUCTION_DEPLOYMENT.md) for:
- Environment configuration checklist
- SSL/TLS setup with Let's Encrypt
- Firebase security configuration
- Docker build & deployment
- Health checks and monitoring
- Rollback procedures
- Troubleshooting guide

**Quick checklist**:
- [ ] Generate strong JWT secret
- [ ] Configure Firebase credentials
- [ ] Set FRONTEND_URL and DASHBOARD_URL
- [ ] Configure email (SMTP)
- [ ] Setup SSL certificate
- [ ] Run `docker-compose build && docker-compose up -d`
- [ ] Verify health checks
- [ ] Test signup and login flows

---

## 🔧 Configuration

### Required Environment Variables (Backend)

```env
NODE_ENV=production
PORT=3000
JWT_SECRET_KEY=<strong-random-key>
FRONTEND_URL=https://your-domain.com
DASHBOARD_URL=https://dashboard.your-domain.com
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=service-account@project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----...
DATABASE_URL=https://your-rtdb.firebaseio.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SENDER_EMAIL=noreply@citeplus.rw
LOG_LEVEL=INFO
```

Generate JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🧪 Testing

### Health Check
```bash
curl http://localhost:3000/api/v1/health
```

### Create User
```bash
curl -X POST http://localhost:3000/api/v1/user/signup \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "user_name": "johndoe",
    "email": "john@example.com",
    "password": "SecurePassword123!",
    "confirm_password": "SecurePassword123!"
  }'
```

---

## 📊 Project Structure

```
cite-plus/
├── backend/                 # Express.js API server
│   ├── src/
│   │   ├── controllers/     # Business logic
│   │   ├── routes/          # API routes
│   │   ├── middlewares/     # Auth, validation, error handling
│   │   ├── validators/      # Joi schemas
│   │   ├── database/        # Firebase initialization
│   │   └── utils/           # Logger, sanitizer, API responses
│   ├── Dockerfile
│   └── package.json
├── landing-page/            # React landing page
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── dashboard/               # React admin dashboard
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── nginx.conf              # Reverse proxy config (HTTPS ready)
├── docker-compose.yml      # Container orchestration
├── PRODUCTION_DEPLOYMENT.md # Deployment guide
├── SECURITY.md             # Security documentation
└── README.md               # This file
```

---

## 🔐 Security & Compliance

- ✅ OWASP Top 10 hardened
- ✅ HTTPS/TLS ready
- ✅ Atomic transactions for data integrity
- ✅ Rate limiting for brute force protection
- ✅ Email verification required
- ✅ Password complexity enforced
- ✅ CORS with explicit origin
- ✅ Input validation & sanitization
- ✅ Health checks & auto-recovery
- ✅ Structured logging

See [SECURITY.md](./SECURITY.md) for complete security checklist and best practices.

---

## 🐛 Troubleshooting

**Backend won't connect to Firebase**:
```bash
docker-compose logs backend | grep Firebase
# Check: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY
```

**CORS errors**:
```bash
# Verify FRONTEND_URL matches your domain
docker exec citeplus-backend env | grep FRONTEND_URL
```

**Rate limiting blocking requests**:
```bash
# Check if IP is blocked (default: 100 req/15min)
# Auth endpoints: 5 attempts/15min, 3 password resets/hour
```

---

## 📈 What Changed (v2.0)

### Security Fixes (Phase 1)
- ✅ Fixed CORS wildcard fallback (security)
- ✅ Removed exposed Firebase API keys from version control
- ✅ Added strong password requirements (12+ chars, complexity)
- ✅ Enforced email verification before login
- ✅ Configured HTTPS in nginx.conf

### Logic Fixes (Phase 2)
- ✅ Fixed subscription race condition using Firestore transactions
- ✅ Replaced console.log with structured logger
- ✅ Added stricter rate limiting on auth endpoints
- ✅ Reduced JSON payload limit from 10MB to 1MB

### Infrastructure (Phase 3)
- ✅ Added health checks to all containers
- ✅ Added resource limits (CPU, memory)
- ✅ Added restart policies for auto-recovery
- ✅ Configured log rotation (10MB max, 3 files)
- ✅ Created production deployment guide

---

## 📝 License & Attribution

Developed and maintained by IMAGE Rwanda / CitePlus Team

---

## 🆘 Support

For issues, security concerns, or deployment questions:
1. Check [PRODUCTION_DEPLOYMENT.md](./PRODUCTION_DEPLOYMENT.md)
2. Review [SECURITY.md](./SECURITY.md)
3. Check application logs: `docker-compose logs backend`
4. Verify environment configuration in `/backend/.env`

Last updated: 2026-03-30
# cite-plus
