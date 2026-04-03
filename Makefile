.PHONY: help up down build restart logs clean clean-all dev-backend dev-landing dev-dashboard setup

# Default target when just running 'make'
help:
	@echo "CitePlus Platform Makefile Commands"
	@echo ""
	@echo "--- Docker Compose Commands ---"
	@echo "make up          - Start all services using docker-compose"
	@echo "make up-build    - Rebuild images and start all services"
	@echo "make down        - Stop and remove all containers"
	@echo "make restart     - Restart all services"
	@echo "make logs        - Tail logs for all services"
	@echo "make build       - Build all docker images"
	@echo "make clean       - Stop containers and remove volumes"
	@echo "make clean-all   - Stop containers, remove volumes, and clean local node_modules"
	@echo ""
	@echo "--- Local Development Commands ---"
	@echo "make setup       - Install npm dependencies for all 3 apps locally"
	@echo "make dev-backend - Start the backend service locally (requires local Firebase credentials)"
	@echo "make dev-landing - Start the landing page locally on port 5173"
	@echo "make dev-dashboard- Start the dashboard app locally on port 5174"

# Docker commands
up:
	docker-compose up -d

dev:
	docker-compose --env-file .env up --build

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

# Local Development Commands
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
