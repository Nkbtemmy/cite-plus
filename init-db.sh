#!/bin/bash

# Initialize PostgreSQL database and run migrations
# This script runs in the backend container after PostgreSQL is healthy

set -e

echo "🔄 Initializing CitePlus Database..."

# Wait for PostgreSQL to be ready
RETRIES=30
until PGPASSWORD=$POSTGRES_PASSWORD psql -h postgres -U $POSTGRES_USER -d $POSTGRES_DB -c "SELECT 1" 2>/dev/null; do
  echo "⏳ Waiting for PostgreSQL to be ready..."
  RETRIES=$((RETRIES - 1))
  if [ $RETRIES -eq 0 ]; then
    echo "❌ PostgreSQL failed to start"
    exit 1
  fi
  sleep 2
done

echo "✅ PostgreSQL is ready!"

# Run Prisma migrations
echo "🔄 Running Prisma migrations..."
npm run db:migrate 2>&1 || {
  echo "⚠️  Migration already applied or error occurred"
}

# Seed database
echo "🔄 Seeding database with Rwanda tourism data..."
npm run db:seed 2>&1 || {
  echo "⚠️  Seed data already exists or error occurred"
}

echo "✅ Database initialization complete!"
