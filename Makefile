.PHONY: help dev up up-build down restart logs build clean clean-all seed fresh setup dev-backend dev-landing dev-dashboard

# ─────────────────────────────────────────
#  Default target
# ─────────────────────────────────────────
help:
	@echo ""
	@echo "CitePlus Platform — Available Commands"
	@echo ""
	@echo "  make dev          Build, migrate, and start all services"
	@echo "  make seed         Load demo data into the database (DESTRUCTIVE)"
	@echo "  make fresh        Full reset: wipe DB → rebuild → migrate → seed"
	@echo ""
	@echo "  make up           Start services (no rebuild)"
	@echo "  make down         Stop and remove containers"
	@echo "  make restart      Restart all services"
	@echo "  make logs         Tail logs for all services"
	@echo "  make build        Build Docker images"
	@echo "  make clean        Stop containers and remove volumes"
	@echo "  make clean-all    Clean + remove node_modules"
	@echo ""
	@echo "  make setup        Install npm deps locally (all apps)"
	@echo "  make dev-backend  Run backend locally (port 3000)"
	@echo "  make dev-landing  Run landing page locally (port 5173)"
	@echo "  make dev-dashboard Run dashboard locally (port 5174)"
	@echo ""

# ─────────────────────────────────────────
#  Primary workflow
# ─────────────────────────────────────────

dev:
	@echo "→ Building images and starting services..."
	docker-compose --env-file .env up --build -d
	@echo ""
	@echo "✓ All services starting."
	@echo "  Landing page : http://localhost/"
	@echo "  Dashboard    : http://localhost/dashboard"
	@echo "  API docs     : http://localhost/api/docs"
	@echo ""
	@echo "  Run 'make seed'  to load demo data (wipes existing data)."
	@echo "  Run 'make logs'  to tail logs."

seed:
	@echo "→ Seeding database (this wipes existing data)..."
	docker exec citeplus-backend node prisma/seed.js
	@echo "✓ Seed complete. See README.md for demo credentials."

fresh: clean
	@echo "→ Full reset: rebuild + migrate + seed..."
	docker-compose --env-file .env up --build -d
	@echo "→ Waiting for backend to be ready..."
	@for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do \
		if docker exec citeplus-backend wget -q --spider http://localhost:3000/api/v1/itineraries/public 2>/dev/null; then \
			break; \
		fi; \
		echo "  waiting... ($$i)"; \
		sleep 3; \
	done
	$(MAKE) seed

# ─────────────────────────────────────────
#  Docker Compose helpers
# ─────────────────────────────────────────
up:
	docker-compose --env-file .env up -d

up-build:
	docker-compose --env-file .env up --build -d

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f

build:
	docker-compose build

clean:
	docker-compose down -v --remove-orphans

clean-all: clean
	rm -rf backend/node_modules
	rm -rf landing-page/node_modules
	rm -rf dashboard/node_modules

# ─────────────────────────────────────────
#  Local development (without Docker)
# ─────────────────────────────────────────
setup:
	cd backend && npm install
	cd landing-page && npm install
	cd dashboard && npm install

dev-backend:
	cd backend && npm run dev

dev-landing:
	cd landing-page && npm run dev

dev-dashboard:
	cd dashboard && npm run dev
