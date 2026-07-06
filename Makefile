.PHONY: dev build test lint clean db-up db-down db-migrate

# Development
dev:
	docker compose up --build -d

dev-logs:
	docker compose logs -f

# Database
db-up:
	docker compose up -d postgres couchdb redis

db-down:
	docker compose down

db-migrate:
	cd packages/database && npx pgtyped -c pgtyped.config.json

# Go Financial Engine
fe-dev:
	cd services/financial-engine && go run ./cmd/server

fe-build:
	cd services/financial-engine && go build -o bin/server ./cmd/server

fe-test:
	cd services/financial-engine && go test ./... -v

fe-lint:
	cd services/financial-engine && golangci-lint run

# NestJS CMMS API
api-dev:
	cd services/cmms-api && npm run start:dev

api-build:
	cd services/cmms-api && npm run build

api-test:
	cd services/cmms-api && npm run test

# Mobile
mobile-dev:
	cd apps/mobile && npx react-native start

# Web
web-dev:
	cd apps/web && npm run dev

# All tests
test: fe-test api-test

# Lint all
lint: fe-lint
	cd services/cmms-api && npm run lint

# Clean
clean:
	rm -rf services/financial-engine/bin
	rm -rf services/cmms-api/dist
	rm -rf apps/mobile/android/app/build
	rm -rf apps/mobile/ios/build
	rm -rf apps/web/.next
	rm -rf packages/*/dist
	rm -rf node_modules
	rm -rf apps/*/node_modules
	rm -rf services/*/node_modules
	rm -rf packages/*/node_modules
