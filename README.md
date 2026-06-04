# Intelligent Investor

A personal finance platform that splits your income into four spending buckets and projects 15-year investment growth.

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  Browser                        │
│   React + Recharts  (port 8080)                 │
└────────────────────┬────────────────────────────┘
                     │  /api/*  (nginx proxy)
┌────────────────────▼────────────────────────────┐
│           Node.js / Express  (port 5000)         │
│   POST /api/calculate                           │
│   POST /api/profiles                            │
│   GET  /api/profiles/:name                      │
│   GET  /health                                  │
└────────────────────┬────────────────────────────┘
                     │  pg driver
┌────────────────────▼────────────────────────────┐
│           PostgreSQL 15  (port 5432)            │
│   financial_profiles  |  spending_plans         │
└─────────────────────────────────────────────────┘
```

---

## Run locally

### Prerequisites
- Docker + Docker Compose

### Start everything

```bash
docker-compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:8080        |
| Backend  | http://localhost:3001/health |
| Database | localhost:5432               |

---

## Environment variables

Copy `.env.example` to `.env` and edit as needed:

```bash
cp .env.example .env
```

| Variable      | Default      | Description              |
|---------------|--------------|--------------------------|
| `DB_HOST`     | `db`         | Postgres hostname        |
| `DB_PORT`     | `5432`       | Postgres port            |
| `DB_NAME`     | `investor_db`| Database name            |
| `DB_USER`     | `postgres`   | Database user            |
| `DB_PASSWORD` | `postgres`   | Database password        |
| `PORT`        | `5000`       | Backend container port   |

---

## Docker volume

Named volume: **`db_data`** — database data persists across `docker-compose down` restarts.

To reset the database completely:
```bash
docker-compose down -v
```

---

## Run tests

### Backend unit tests
```bash
cd backend && npm run test:unit
```

### Backend integration tests
```bash
cd backend && npm run test:integration
```

### Frontend component tests (React Testing Library + Vitest)
```bash
cd frontend && npm test
```

### E2E tests (Cypress — requires running app)
```bash
docker-compose up -d
npx cypress run
```

---

## CI/CD Pipeline

Triggered on push/PR to `main`, `stage`, `dev`.

| Stage | What it does |
|-------|-------------|
| **Test** | Runs unit + integration + component tests |
| **Build** | Builds and pushes Docker image to Docker Hub |
| **Health Check** | Starts compose stack, asserts `/health` returns 200 |
| **Deploy to Staging** | SSH deploys to staging VM (stage branch only) |

### Required GitHub Secrets

| Secret | Purpose |
|--------|---------|
| `DOCKERHUB_USERNAME` | Docker Hub login |
| `DOCKERHUB_TOKEN` | Docker Hub access token |
| `STAGING_HOST` | Staging server IP |
| `STAGING_USER` | SSH username |
| `STAGING_SSH_KEY` | Private SSH key |

### Trigger a staging deploy

```bash
git checkout stage
git merge dev
git push origin stage
```

---

## Git branch strategy

```
main   ← production-ready only
stage  ← pre-production (triggers staging deploy)
dev    ← active development
feature/* ← individual features, merged via PR
```

---

## Calculation formulas

| Output | Formula |
|--------|---------|
| Bank Net | `grossSalary × 0.68` |
| Fixed Costs | `bankNet × 0.55` |
| Savings Goals | `bankNet × 0.10` |
| Active Investments | `bankNet × 0.10` |
| Guilt-Free Spending | `bankNet × 0.275` |
| Wealth Projection (year n) | `activeInvestments × (1.07)^n` |
