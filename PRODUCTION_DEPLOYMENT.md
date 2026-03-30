# CitePlus Production Deployment Guide

## Pre-Deployment Checklist

### 1. Environment Configuration
- [ ] Generate a strong JWT secret key:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```
- [ ] Set `JWT_SECRET_KEY` in `backend/.env` with the generated key
- [ ] Set `FRONTEND_URL` and `DASHBOARD_URL` to your production domains
- [ ] Configure Firebase credentials:
  - Option A: Upload `serviceAccountKey.json` file
  - Option B (Recommended): Set `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` environment variables
- [ ] Configure email (Nodemailer):
  - Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
  - Set `SENDER_EMAIL` to noreply email address
- [ ] **CRITICAL**: Ensure `.env` files are NEVER committed to version control

### 2. SSL/TLS Configuration

#### Using Let's Encrypt with Certbot:

```bash
# Install certbot (macOS)
brew install certbot

# Obtain certificate (replace with your domain)
sudo certbot certonly --standalone -d citeplus.example.com -d dashboard.citeplus.example.com -d www.citeplus.example.com

# Certificates will be saved to:
# /etc/letsencrypt/live/citeplus.example.com/fullchain.pem
# /etc/letsencrypt/live/citeplus.example.com/privkey.pem
```

#### Configure nginx.conf:
1. Uncomment the HTTPS server block in `nginx.conf`
2. Update `server_name` to your domain
3. Mount certificates as volumes in `docker-compose.yml`:
```yaml
volumes:
  - /etc/letsencrypt:/etc/letsencrypt:ro
  - /var/www/certbot:/var/www/certbot:ro
```

### 3. Firebase Security

- [ ] Rotate Firebase API keys:
  1. Go to Firebase Console → Project Settings
  2. Create a new service account key
  3. Update `FIREBASE_PRIVATE_KEY` in backend/.env
  4. Delete old key from Firebase Console
- [ ] Enable Firestore authentication rules
- [ ] Set up database backups (Firebase → Backups)

### 4. Database Setup

```bash
# Verify Firestore connectivity
curl -X GET "http://localhost:3000/api/v1/health" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 5. Build & Deploy

```bash
# Navigate to project directory
cd /path/to/cite-plus

# Build all services
docker-compose build

# Start services
docker-compose up -d

# Verify services are running
docker-compose ps

# Check logs
docker-compose logs -f backend
docker-compose logs -f nginx
```

### 6. Post-Deployment Verification

#### API Health Check:
```bash
curl http://your-domain/api/v1/health
```

#### API Documentation:
Visit: `http://your-domain/api/docs`

#### Test User Signup:
```bash
curl -X POST http://your-domain/api/v1/user/signup \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Test",
    "last_name": "User",
    "user_name": "testuser",
    "email": "test@example.com",
    "password": "SecurePassword123!",
    "confirm_password": "SecurePassword123!"
  }'
```

#### Test Activity Creation:
```bash
# First, login to get JWT token
curl -X POST http://your-domain/api/v1/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePassword123!"
  }'

# Then create activity (replace TOKEN with JWT)
curl -X POST http://your-domain/api/v1/activities \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Mountain Hiking",
    "description": "Experience the beautiful mountains",
    "type": "hiking",
    "location": "Volcanoes National Park",
    "date": "2026-05-15",
    "max_participants": 20,
    "price": 100,
    "currency": "RWF",
    "difficulty": "moderate"
  }'
```

### 7. Monitoring & Maintenance

#### Logs:
```bash
# View container logs
docker-compose logs backend
docker-compose logs nginx

# View persistent logs (if enabled)
tail -f /var/log/docker-compose/backend.log
```

#### Resource Usage:
```bash
docker stats citeplus-backend citeplus-nginx citeplus-landing citeplus-dashboard
```

#### Database Backup:
```bash
# Manual backup (Firebase Console → Backups → Create Backup)
# Auto-backup should be configured in Firebase
```

#### Rate Limiting:
- Global API limit: 100 requests per 15 minutes
- Configure stricter limits per endpoint as needed

#### SSL Certificate Renewal:
```bash
# Auto-renew with cron (add to crontab)
0 0 1 * * sudo certbot renew --quiet && docker-compose reload

# Or manual renewal
sudo certbot renew
docker-compose restart nginx
```

### 8. Security Hardening

- [ ] Enable Firestore security rules (see `FIRESTORE_RULES.txt`)
- [ ] Configure WAF (Web Application Firewall) rules
- [ ] Enable DDoS protection (via CloudFlare or AWS Shield)
- [ ] Set up monitoring alerts (Sentry, DataDog, or CloudWatch)
- [ ] Regular security audits and penetration testing
- [ ] Keep dependencies updated: `npm audit fix`

### 9. Scaling Considerations

For higher traffic:
1. **Multiple backend instances**: Use Docker Swarm or Kubernetes
2. **Load balancer**: Configure nginx with upstream backend pool
3. **Caching**: Add Redis for session/activity caching
4. **Database**: Scale Firestore (auto-scaling or sharding)
5. **CDN**: Serve static assets via CloudFlare or AWS CloudFront

### 10. Rollback Procedure

```bash
# If deployment fails, rollback to previous version
docker-compose down
docker-compose up -d  # Uses last built images
```

## Environment Variables Summary

Required for production:

```bash
# Backend
NODE_ENV=production
PORT=3000
JWT_SECRET_KEY=<strong-random-key>
FRONTEND_URL=https://citeplus.example.com
DASHBOARD_URL=https://dashboard.citeplus.example.com
FIREBASE_PROJECT_ID=citeplus-b61cb
FIREBASE_CLIENT_EMAIL=<service-account-email>
FIREBASE_PRIVATE_KEY=<private-key-content>
DATABASE_URL=https://citeplus-b61cb-default-rtdb.firebaseio.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<email>
SMTP_PASS=<app-password>
SENDER_EMAIL=noreply@citeplus.rw
LOG_LEVEL=INFO
```

## Support & Troubleshooting

### Backend won't start:
```bash
docker-compose logs backend
# Check: JWT_SECRET_KEY, FRONTEND_URL, Firebase credentials
```

### CORS errors:
```
Check FRONTEND_URL matches your domain
Verify backend sees correct origin: docker exec citeplus-backend env | grep FRONTEND_URL
```

### SSL certificate issues:
```bash
# Verify certificate
sudo openssl x509 -in /etc/letsencrypt/live/citeplus.example.com/fullchain.pem -text -noout

# Renew certificate
sudo certbot renew --force-renewal
```

### Database connection failures:
```bash
# Check Firebase credentials
docker exec citeplus-backend env | grep FIREBASE

# Test connectivity
curl https://firestore.googleapis.com/...
```

## Additional Resources

- [Firebase Admin SDK Docs](https://firebase.google.com/docs/admin/setup)
- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Let's Encrypt Documentation](https://letsencrypt.org/docs/)
- [Docker Production Best Practices](https://docs.docker.com/develop/dev-best-practices/)
