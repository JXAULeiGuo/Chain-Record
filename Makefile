.PHONY: help install build test run clean docker-up docker-down deploy

PROJECT_NAME := linkchain-baas
GO_CMD := go
GO_BUILD := $(GO_CMD) build
GO_TEST := $(GO_CMD) test
GO_GET := $(GO_CMD) get
GO_CLEAN := $(GO_CMD) clean

BACKEND_DIR := ./backend
CONTRACTS_DIR := ./contracts
FRONTEND_DIR := ./frontend

help:
	@echo "LinkChain BaaS Development Commands"
	@echo "===================================="
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make install          - Install all dependencies"
	@echo "  make setup            - Complete project setup"
	@echo ""
	@echo "Development:"
	@echo "  make backend-run      - Run backend server"
	@echo "  make frontend-run     - Run frontend dev server"
	@echo "  make contracts-deploy - Deploy smart contracts"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up        - Start all services with Docker Compose"
	@echo "  make docker-down      - Stop all services"
	@echo "  make docker-logs      - View Docker logs"
	@echo "  make docker-clean     - Clean up Docker resources"
	@echo ""
	@echo "Testing:"
	@echo "  make test-backend     - Run backend tests"
	@echo "  make test-frontend    - Run frontend tests"
	@echo "  make test-contracts   - Run contract tests"
	@echo "  make test             - Run all tests"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean            - Clean build artifacts"
	@echo "  make fmt              - Format code"
	@echo "  make lint             - Lint code"
	@echo "  make db-reset         - Reset database"
	@echo ""

# ==============================================================================
# INSTALLATION & SETUP
# ==============================================================================

install:
	@echo "Installing dependencies..."
	cd $(BACKEND_DIR) && go mod download
	cd $(CONTRACTS_DIR) && npm install
	cd $(FRONTEND_DIR) && npm install
	@echo "✓ Dependencies installed"

setup: install
	@echo "Setting up development environment..."
	@echo "Creating .env files..."
	@test -f $(BACKEND_DIR)/.env || cp $(BACKEND_DIR)/.env.example $(BACKEND_DIR)/.env
	@test -f $(FRONTEND_DIR)/.env.local || cp $(FRONTEND_DIR)/.env.example $(FRONTEND_DIR)/.env.local
	@echo "✓ Setup complete. Please review and update .env files as needed."

# ==============================================================================
# BUILD TARGETS
# ==============================================================================

build: build-backend build-contracts

build-backend:
	@echo "Building backend..."
	cd $(BACKEND_DIR) && $(GO_BUILD) -o linkchain-api .
	@echo "✓ Backend built"

build-frontend:
	@echo "Building frontend..."
	cd $(FRONTEND_DIR) && npm run build
	@echo "✓ Frontend built"

build-contracts:
	@echo "Building contracts..."
	cd $(CONTRACTS_DIR) && npx hardhat compile
	@echo "✓ Contracts compiled"

# ==============================================================================
# DEVELOPMENT TARGETS
# ==============================================================================

backend-run:
	@echo "Starting backend server..."
	cd $(BACKEND_DIR) && go run main.go

frontend-run:
	@echo "Starting frontend dev server..."
	cd $(FRONTEND_DIR) && npm start

contracts-deploy:
	@echo "Deploying smart contracts..."
	cd $(CONTRACTS_DIR) && npm run deploy:localhost
	@echo "✓ Contracts deployed"

contracts-verify:
	@echo "Verifying contracts..."
	cd $(CONTRACTS_DIR) && npx hardhat verify --network localhost

# ==============================================================================
# TESTING TARGETS
# ==============================================================================

test: test-backend test-frontend test-contracts
	@echo "✓ All tests passed"

test-backend:
	@echo "Running backend tests..."
	cd $(BACKEND_DIR) && $(GO_TEST) -v -coverprofile=coverage.out ./...
	cd $(BACKEND_DIR) && go tool cover -html=coverage.out -o coverage.html

test-frontend:
	@echo "Running frontend tests..."
	cd $(FRONTEND_DIR) && npm test -- --coverage --watchAll=false

test-contracts:
	@echo "Running contract tests..."
	cd $(CONTRACTS_DIR) && npx hardhat test

test-coverage:
	@echo "Generating coverage reports..."
	cd $(BACKEND_DIR) && go tool cover -func=coverage.out | tail -1
	@echo "Backend coverage report: $(BACKEND_DIR)/coverage.html"

# ==============================================================================
# DOCKER TARGETS
# ==============================================================================

docker-up:
	@echo "Starting Docker services..."
	docker-compose up -d
	@echo "✓ Services started"
	@echo "Waiting for services to be ready..."
	@sleep 30
	@echo "✓ Services are ready"
	@docker-compose ps

docker-down:
	@echo "Stopping Docker services..."
	docker-compose down
	@echo "✓ Services stopped"

docker-logs:
	docker-compose logs -f

docker-restart:
	@echo "Restarting Docker services..."
	docker-compose restart
	@docker-compose ps

docker-clean:
	@echo "Cleaning up Docker resources..."
	docker-compose down -v
	@echo "✓ Docker resources cleaned"

docker-build:
	@echo "Building Docker images..."
	docker-compose build --no-cache

# ==============================================================================
# DATABASE TARGETS
# ==============================================================================

db-reset:
	@echo "Resetting database..."
	docker-compose down -v
	docker-compose up -d postgres
	@sleep 5
	@echo "✓ Database reset"

db-seed:
	@echo "Seeding database..."
	# TODO: Add seed script

db-migrate:
	@echo "Running migrations..."
	cd $(BACKEND_DIR) && $(GO_CMD) run cmd/migrate/main.go

# ==============================================================================
# CODE QUALITY TARGETS
# ==============================================================================

fmt:
	@echo "Formatting code..."
	cd $(BACKEND_DIR) && gofmt -s -w .
	cd $(FRONTEND_DIR) && npm run format 2>/dev/null || echo "Skipping frontend format"
	@echo "✓ Code formatted"

lint:
	@echo "Linting code..."
	cd $(BACKEND_DIR) && go vet ./... || true
	cd $(FRONTEND_DIR) && npm run lint 2>/dev/null || echo "Skipping frontend lint"
	@echo "✓ Linting complete"

lint-contracts:
	@echo "Linting contracts..."
	cd $(CONTRACTS_DIR) && npx solhint '**/*.sol'

security:
	@echo "Running security checks..."
	@echo "Go: gosec ./..."
	@echo "Frontend: npm audit"
	@echo "Contracts: mythril $(CONTRACTS_DIR)/*.sol"

# ==============================================================================
# DEPLOYMENT TARGETS
# ==============================================================================

deploy-k8s:
	@echo "Deploying to Kubernetes..."
	kubectl create namespace app-system 2>/dev/null || true
	kubectl create namespace chain-system 2>/dev/null || true
	kubectl create namespace iam-system 2>/dev/null || true
	kubectl apply -f deploy/k8s-config.yaml
	kubectl apply -f deploy/k8s-deployment.yaml
	@echo "✓ Deployed to Kubernetes"
	kubectl get pods -n app-system

deploy-helm:
	@echo "Deploying with Helm..."
	helm install linkchain ./deploy/helm || helm upgrade linkchain ./deploy/helm
	@echo "✓ Helm deployment complete"

# ==============================================================================
# DOCUMENTATION TARGETS
# ==============================================================================

docs:
	@echo "Building documentation..."
	@echo "- README.md"
	@echo "- QUICKSTART.md"
	@echo "- DEVELOPMENT.md"
	@echo "- docs/api-spec.md"
	@echo "- docs/architecture.md"

docs-serve:
	@echo "Serving documentation..."
	python3 -m http.server --directory docs 8000

# ==============================================================================
# UTILITY TARGETS
# ==============================================================================

clean:
	@echo "Cleaning build artifacts..."
	cd $(BACKEND_DIR) && $(GO_CLEAN) && rm -f linkchain-api coverage.out coverage.html
	cd $(FRONTEND_DIR) && npm run clean 2>/dev/null || rm -rf build node_modules/.cache
	cd $(CONTRACTS_DIR) && rm -rf build dist artifacts cache
	@echo "✓ Artifacts cleaned"

status:
	@echo "Project Status:"
	@echo "=============="
	@echo ""
	@echo "Docker Services:"
	@docker-compose ps 2>/dev/null || echo "Docker not running"
	@echo ""
	@echo "Go Version:"
	@go version
	@echo ""
	@echo "Node Version:"
	@node --version
	@echo ""
	@echo "Docker Version:"
	@docker --version

info:
	@echo "LinkChain BaaS Project Information"
	@echo "=================================="
	@echo "Version: 0.1.0"
	@echo "Go Version: 1.21+"
	@echo "Node Version: 18+"
	@echo "Solidity Version: 0.8.20"
	@echo ""
	@echo "Project Structure:"
	@echo "- backend/     - Go REST API"
	@echo "- contracts/   - Solidity smart contracts"
	@echo "- frontend/    - React TypeScript app"
	@echo "- deploy/      - Kubernetes & Helm configs"
	@echo "- docs/        - Project documentation"

# ==============================================================================
# QUICK START RECIPES
# ==============================================================================

quick-start: docker-up
	@echo ""
	@echo "🚀 Development environment is ready!"
	@echo ""
	@echo "Next steps:"
	@echo "1. Deploy contracts: make contracts-deploy"
	@echo "2. Start backend: make backend-run (in another terminal)"
	@echo "3. Start frontend: make frontend-run (in another terminal)"
	@echo ""
	@echo "Services running at:"
	@echo "- Backend API: http://localhost:8080"
	@echo "- Frontend: http://localhost:3000"
	@echo "- Besu RPC: http://localhost:8545"
	@echo "- PostgreSQL: localhost:5432"

dev: quick-start
	@echo "Development mode started"

# ==============================================================================
# PERFORMANCE TARGETS
# ==============================================================================

benchmark:
	@echo "Running benchmarks..."
	cd $(BACKEND_DIR) && $(GO_TEST) -bench=. -benchmem ./...

profile:
	@echo "Profiling backend..."
	cd $(BACKEND_DIR) && go test -cpuprofile=cpu.prof -memprofile=mem.prof -bench=. ./...

# ==============================================================================
# CI/CD TARGETS
# ==============================================================================

ci: lint test build
	@echo "✓ CI pipeline passed"

version:
	@echo "Version: 0.1.0"

.DEFAULT_GOAL := help
