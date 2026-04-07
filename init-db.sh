#!/bin/sh
# init-db.sh — runs inside the migrate container (node:20-alpine)
# Applies pending Prisma migrations then exits.
# The container depends on postgres:service_healthy so DB is already up.
#
# To seed demo data AFTER this: docker exec citeplus-backend node prisma/seed.js

set -e

echo "→ Running Prisma migrations..."
npx prisma generate dev
npx prisma db seed
npx prisma migrate deploy

echo "✓ Migrations applied. Database is ready."
