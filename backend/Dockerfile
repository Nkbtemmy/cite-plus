# Backend Dockerfile
FROM node:20-alpine AS base

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm install && npm cache clean --force

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Expose port
EXPOSE 3000

# Push schema to DB then start the server
# To seed initial data: docker exec citeplus-backend node prisma/seed.js
CMD sh -c "npx prisma db push && node src/index.js"
