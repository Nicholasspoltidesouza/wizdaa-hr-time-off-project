# Time-Off Microservice (Take-Home Exercise)

Backend microservice built with NestJS and SQLite to manage the time-off request lifecycle and keep balance integrity between ExampleHR and an external HCM source of truth.

## Objectives

- Manage time-off requests by employee and location.
- Keep local balances synchronized with HCM using realtime and batch flows.
- Apply defensive validation to avoid invalid requests and insufficient balance operations.
- Expose a documented REST API with Swagger UI.

## Stack

- Node.js + NestJS
- SQLite (`better-sqlite3`)
- Swagger (`@nestjs/swagger`)
- Jest (unit, integration-like, and e2e tests)
- Docker + Docker Compose

## Architecture

The service follows a layered architecture:

- `domain`: entities and domain enums
- `application`: use cases and abstract ports
- `infrastructure`: SQLite repositories and mock HCM adapter
- `interface`: HTTP controllers and DTOs

The project uses abstract classes as application ports and concrete infrastructure adapters to enforce decoupling.

## Project Structure

```text
src/
  app.module.ts
  main.ts
  time-off/
    application/
      ports/
      use-cases/
    domain/
    infrastructure/
      hcm/
      sqlite/
    interface/
      http/
test/
  app.e2e-spec.ts
TRD.md
Dockerfile
docker-compose.yml
```

## API Documentation

Swagger UI is available at:

- `GET /docs`

When running locally, access:

- `http://localhost:3000/docs`

## Main Endpoints

- `POST /time-off/requests`
- `POST /time-off/requests/:requestId/approve`
- `POST /time-off/requests/:requestId/reject`
- `GET /time-off/balances/:employeeId/:locationId`
- `POST /time-off/sync/batch`
- `POST /time-off/sync/realtime/:employeeId/:locationId`

Mock HCM endpoints for local simulation and testing:

- `GET /hcm-mock/balances`
- `GET /hcm-mock/balances/:employeeId/:locationId`
- `POST /hcm-mock/requests/validate-reserve`
- `POST /hcm-mock/balances/adjust`
- `POST /hcm-mock/balances/seed`
- `POST /hcm-mock/balances/reset`

## Running Locally

1. Install dependencies:

```bash
npm install
```

2. Run in development mode:

```bash
npm run start:dev
```

3. Optional production build:

```bash
npm run build
npm run start:prod
```

## Running with Docker

Build and start:

```bash
docker compose up --build
```

The API will be available at:

- `http://localhost:3000`
- `http://localhost:3000/docs`

## Tests

Run unit tests:

```bash
npm test
```

Run e2e tests:

```bash
npm run test:e2e
```

Generate coverage report:

```bash
npm run test:cov
```

Latest local results:

- Unit tests: passing
- E2E tests: passing
- Coverage (overall):
  - Statements: 86%
  - Branches: 71.42%
  - Functions: 97.82%
  - Lines: 86.03%

## Technical Document

The full technical requirement document is available at:

- `TRD.md`

It includes:

- problem analysis
- proposed solution
- architectural decisions
- alternatives considered
- testing strategy
