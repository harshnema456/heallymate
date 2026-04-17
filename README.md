# HealyMate

> Mental wellness SaaS — conversational AI, sentiment analysis, and evidence-based coping tools.

**Stack:** Node.js 24 · Express 5 · TypeScript · MongoDB Atlas · Next.js · Python FastAPI · Docker

---

## Repository Structure

```
healymate/
├── backend-node/     # Express 5 REST API + Socket.io
├── backend-python/   # FastAPI AI/ML microservice
├── frontend/         # Next.js 15 App Router
└── docs/
```

---

## Quick Start — Local Development

### Prerequisites

- Node.js **24.x** (Active LTS) — `node -v`
- Python **3.12+** — `python --version`
- MongoDB Atlas account (or local `mongod`)
- Git

### 1. Clone & Configure

```bash
git clone https://github.com/your-org/healymate.git
cd healymate
```

### 2. Backend Node.js

```bash
cd backend-node

# Install dependencies (frozen lockfile — reproducible)
npm ci

# Copy & fill env vars
cp .env.example .env
# Edit .env — add MONGODB_URI, JWT secrets, SMTP creds, etc.

# Generate JWT secrets (run twice for different values)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Generate Encryption key
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Start dev server (with hot reload)
npm run dev
```

API will be available at `http://localhost:5000`

### 3. Backend Python (AI Service)

```bash
cd backend-python

# Create virtual environment
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy & fill env vars
cp .env.example .env

# Start dev server
uvicorn app.main:app --reload --port 8000
```

AI service will be available at `http://localhost:8000`

### 4. Frontend

```bash
cd frontend

npm ci
cp .env.example .env.local
# Edit .env.local — set NEXT_PUBLIC_API_BASE_URL=http://localhost:5000

npm run dev
```

Frontend will be available at `http://localhost:3000`

---

## Testing

### Backend Node.js

```bash
cd backend-node
npm run typecheck    # TypeScript strict check
npm test             # Jest unit tests
npm audit            # Security scan
```

### Postman

Import `backend-node/postman/collection.json` and `backend-node/postman/environment.json`.

Run order:
1. POST `/auth/register`
2. POST `/auth/login`
3. GET `/users/me`
4. (Run your module endpoints)
5. POST `/auth/refresh`
6. POST `/auth/logout`
7. GET `/users/me` → expect 401

### Health Checks

```bash
curl http://localhost:5000/health   # → 200 {"status":"ok"}
curl http://localhost:5000/ready    # → 200 {"status":"ok","db":"connected"}
```

---

## CI/CD

GitHub Actions runs on every PR:
- `npm ci` (backend + frontend)
- `tsc --noEmit` typecheck
- `npm test`
- `npm audit --audit-level=high`

See `.github/workflows/ci.yml`.

---

## Environment Variables

See `backend-node/.env.example`, `backend-python/.env.example`, and `frontend/.env.example` for all required variables with descriptions.

> ⚠️ **Never commit real `.env` files.** Only `.env.example` templates are committed.

---

## Security

- AES-256-GCM encryption for all journal content at rest
- bcrypt (cost 10+) for passwords and refresh token hashes
- JWT access tokens: 15-minute expiry, memory-only in frontend
- Refresh tokens: 7-day expiry, HttpOnly Secure SameSite=Strict cookie
- Full middleware security stack: helmet · CORS · mongo-sanitize · rate-limit
- GDPR: data export + soft-delete + 30-day hard-delete
- Crisis escalation: keyword detection → tiered response workflow

---

*Built with care for mental wellness. HealyMate — your companion, always.*
