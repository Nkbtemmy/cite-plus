# CitePlus Production Deployment Checklist

## Pre-Flight (Do This First)

### 1. Generate Secrets
```bash
# Generate strong JWT secret
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
echo "JWT_SECRET_KEY=$JWT_SECRET" >> backend/.env
```

### 2. Firebase Configuration
- [ ] Download service account JSON from Firebase Console
- [ ] Extract these values:
  - FIREBASE_PROJECT_ID
  - FIREBASE_CLIENT_EMAIL
  - FIREBASE_PRIVATE_KEY (add literal `\n` for newlines)
- [ ] Add to `backend/.env`

### 3. Email Configuration
- [ ] Create Gmail app password: https://myaccount.google.com/apppasswords
- [ ] Add to `backend/.env`:
  - SMTP_USER=your-email@gmail.com
  - SMTP_PASS=your-app-password

### 4. Domain Configuration
- [ ] Set FRONTEND_URL (e.g., https://citeplus.example.com)
- [ ] Set DASHBOARD_URL (e.g., https://dashboard.citeplus.example.com)
- [ ] Ensure DNS points to server

### 5. SSL Certificate
- [ ] Install certbot: `brew install certbot` (or `apt-get`)
- [ ] Get certificate: `sudo certbot certonly --standalone -d citeplus.example.com`
- [ ] Add paths to docker-compose.yml volume mounts

## Deployment (Execute)

```bash
# Build images
docker-compose build

# Verify images
docker images | grep citeplus

# Start services
docker-compose up -d

# Verify running
docker-compose ps
```

## Post-Deployment (Verify)

### Health Checks
```bash
# Check all services
curl http://localhost/api/v1/health
curl -I http://localhost/
curl -I http://localhost/dashboard
```

### Logs
```bash
# Monitor logs
docker-compose logs -f backend
docker-compose logs -f nginx
```

### Test Signup
```bash
curl -X POST http://localhost/api/v1/user/signup \
  -H "Content-Type: application/json" \
  -d '{
    "first_name":"Test",
    "last_name":"User",
    "user_name":"testuser",
    "email":"test@example.com",
    "password":"SecurePass123!",
    "confirm_password":"SecurePass123!"
  }'
```

### Check Email Verification
- [ ] Email should arrive in inbox
- [ ] Click verification link
- [ ] Verify link works and updates database

### Test Login
```bash
curl -X POST http://localhost/api/v1/user/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"test@example.com",
    "password":"SecurePass123!"
  }'
```

## Monitoring (Ongoing)

### Daily
- [ ] Check container status: `docker-compose ps`
- [ ] Check recent logs for errors
- [ ] Verify SSL certificate status

### Weekly
- [ ] Review error rates
- [ ] Check resource usage: `docker stats`
- [ ] Test database backups

### Monthly
- [ ] Update dependencies: `npm audit fix`
- [ ] Review security advisories
- [ ] Renew SSL certificate (if manual)

## Troubleshooting

### Backend not starting
```bash
docker-compose logs backend
# Check: JWT_SECRET_KEY, FRONTEND_URL, Firebase credentials
docker-compose restart backend
```

### CORS errors
```bash
# Verify FRONTEND_URL
docker exec citeplus-backend env | grep FRONTEND_URL
# Update if wrong
docker-compose down
docker-compose up -d
```

### Database connection error
```bash
# Check Firebase config
docker exec citeplus-backend env | grep FIREBASE
# Verify credentials are correct
```

### SSL certificate issues
```bash
# Check expiry
sudo openssl x509 -in /etc/letsencrypt/live/example.com/fullchain.pem -noout -dates
# Renew
sudo certbot renew
docker-compose restart nginx
```

## Rollback

If deployment fails:
```bash
# Stop services
docker-compose down

# Rebuild from last known good state
docker-compose up -d

# Or rollback docker images
docker-compose pull  # Use previous versions
docker-compose up -d
```

## Essential Files

- ✅ `/backend/.env` - Must be configured before deployment
- ✅ `docker-compose.yml` - Container orchestration config
- ✅ `nginx.conf` - Reverse proxy with HTTPS
- ✅ `PRODUCTION_DEPLOYMENT.md` - Detailed deployment guide
- ✅ `SECURITY.md` - Security best practices

## Success Criteria

- [ ] All containers running: `docker-compose ps` shows "Up"
- [ ] Health checks passing: `docker ps` shows healthy status
- [ ] API responds: `curl http://localhost/api/v1/health` returns 200
- [ ] Landing page loads: `curl http://localhost/` returns HTML
- [ ] Dashboard loads: `curl http://localhost/dashboard` returns HTML
- [ ] User can signup with valid password
- [ ] Verification email received
- [ ] User can login after verification
- [ ] API Docs accessible at `/api/docs`
- [ ] HTTPS working (no warnings)

**Deployment Complete!** ✅
