# HealyMate — Product Requirements Document (PRD)

> **Version:** 1.0  
> **Brand:** HealyMate  
> **Industry:** Mental Wellness SaaS (Web App)  
> **Color Theme:** `#2E3311` (Primary Dark Olive) — supports Dark & Light themes  
> **Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision & Goals](#2-product-vision--goals)
3. [Tech Stack](#3-tech-stack)
4. [Repository Structure](#4-repository-structure)
5. [Pages & Navigation](#5-pages--navigation)
6. [Feature Modules](#6-feature-modules)
7. [API Architecture](#7-api-architecture)
8. [Database Schema](#8-database-schema)
9. [Authentication & Security](#9-authentication--security)
10. [Environment Variables](#10-environment-variables)
11. [Design System](#11-design-system)
12. [Non-Functional Requirements](#12-non-functional-requirements)
13. [Milestones & Delivery Plan](#13-milestones--delivery-plan)

---

## 1. Executive Summary

**HealyMate** is a web-based mental wellness support platform powered by conversational AI, sentiment analysis, and evidence-based coping tools. It provides users with a safe, private space to journal, track emotional patterns, speak with AI counsellors, and access structured coping strategies — all with privacy and safety baked in from day one.

The platform is designed as a SaaS product with tiered subscription plans, and built with HIPAA-aligned practices for logging, encryption, and data residency.

---

## 2. Product Vision & Goals

### Vision

> Democratize access to mental wellness support through empathetic AI agents that are private-first, clinically informed, and always available.

### Primary Goals

- Give users a low-barrier, stigma-free entry point to mental health support
- Detect emotional patterns using AI/ML and surface insights to users over time
- Route users to crisis intervention workflows when at-risk language is detected
- Offer a professional counsellor marketplace as a premium tier
- Maintain trust through end-to-end encryption and transparent data policies

### Success Metrics

| Metric | Target (6 months) |
|---|---|
| Monthly Active Users | 10,000 |
| Journal entries per DAU | ≥ 3 |
| 7-day retention | ≥ 45% |
| Crisis escalation false-positive rate | < 5% |
| NPS score | ≥ 50 |

---

## 3. Tech Stack

### Frontend

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js (React) | App Router, SSR/SSG |
| Language | TypeScript | Strict mode |
| Styling | Tailwind CSS | Custom theme via `tailwind.config.ts` |
| State (server) | TanStack Query | Caching, retries, invalidation |
| State (client) | Zustand | UI state, auth store |
| Forms | React Hook Form + Zod | Client-side validation |
| HTTP Client | Axios | Interceptors for token refresh |
| HTML Sanitize | DOMPurify | XSS prevention for user content |
| Animations | Framer Motion | Micro-interactions |
| Charts | Recharts | Mood trend visualization |
| Rich Text | TipTap | Journal editor |

### Backend — Node.js (Primary API)

| Layer | Technology | Notes |
|---|---|---|
| Runtime | Node.js (Active LTS) | Verify on nodejs.org |
| Framework | Express.js | REST API |
| Language | TypeScript | Strict mode |
| ODM | Mongoose | MongoDB Atlas |
| Validation | Zod | All route bodies/params |
| Auth | Email/Password only | bcryptjs + JWT |
| JWT | jsonwebtoken | Access (15m) + Refresh (7d) |
| Security | helmet, cors, express-rate-limit, express-mongo-sanitize | Full stack |
| Email | Nodemailer | SMTP / Resend |
| Real-time | Socket.io | Counsellor chat, live notifications |
| Jobs | node-cron | Reminder scheduler, report delivery |
| Logging | Winston | Structured JSON, PII-redacted |
| Monitoring | @sentry/node | Error tracking with scrubbing |
| Encryption | AES-256-GCM (Node crypto) | Journal entry encryption |

### Backend — Python (AI/ML Service)

| Layer | Technology | Notes |
|---|---|---|
| Framework | FastAPI | Async AI microservice |
| Language | Python 3.12+ | Type-annotated |
| LLM Integration | OpenAI GPT API / Google Gemini | Conversational AI |
| Sentiment Analysis | Hugging Face Transformers (BERT) | On-device or API |
| Pattern Detection | scikit-learn | Time-series sentiment tracking |
| Agent Orchestration | LangChain | Multi-agent (CBT, SFBT modules) |
| RAG | LangChain + Vector DB (Pinecone/Chroma) | Context-aware exercise recommendations |
| Speech-to-Text | Whisper API / Vosk (offline) | Voice journal option |
| Containerization | Docker | Consistent staging/production |
| CI/CD | GitHub Actions | Automated testing + deployment |

### Database

| Store | Technology | Purpose |
|---|---|---|
| Primary DB | MongoDB Atlas | Users, journals, sessions, counsellors |
| Vector DB | Pinecone / Chroma | RAG embeddings for coping strategies |
| Cache | Redis (optional v2) | Session cache, rate limit counters |

### Infrastructure

| Layer | Service |
|---|---|
| Frontend Deploy | Vercel |
| Node API Deploy | Render / Railway |
| Python API Deploy | Railway / Fly.io (Docker) |
| Database | MongoDB Atlas (M10+) |
| File Storage | Cloudinary / AWS S3 |
| Secret Management | Environment variables (Vault in v2) |

---

## 4. Repository Structure

```
healymate/
├── frontend/                          # Next.js app
│   ├── src/
│   │   ├── app/                       # Next.js App Router pages
│   │   │   ├── (public)/
│   │   │   │   ├── page.tsx           # Home
│   │   │   │   ├── about/page.tsx
│   │   │   │   ├── contact/page.tsx
│   │   │   │   └── privacy-policy/page.tsx
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   └── (dashboard)/
│   │   │       ├── layout.tsx         # Auth-protected layout
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── journal/page.tsx
│   │   │       ├── chat/page.tsx
│   │   │       ├── coping/page.tsx
│   │   │       ├── counsellors/page.tsx
│   │   │       └── settings/page.tsx
│   │   ├── components/
│   │   │   ├── ui/                    # Reusable Tailwind components
│   │   │   ├── layout/                # Header, Footer, Sidebar
│   │   │   └── features/              # Feature-specific components
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   │   ├── client.ts          # Axios base + interceptors
│   │   │   │   └── refreshClient.ts
│   │   │   └── env.ts                 # Zod VITE_* validation
│   │   ├── auth/
│   │   │   ├── AuthProvider.tsx
│   │   │   └── tokenStore.ts          # In-memory only
│   │   ├── hooks/                     # Custom React hooks
│   │   ├── store/                     # Zustand stores
│   │   └── types/
│   ├── public/
│   ├── .env.example
│   ├── tailwind.config.ts
│   ├── next.config.ts
│   └── package.json
│
├── backend-node/                      # Express.js API
│   ├── src/
│   │   ├── server.ts
│   │   ├── app.ts
│   │   ├── config/
│   │   │   ├── env.ts                 # Zod env validation
│   │   │   └── db.ts
│   │   ├── middleware/
│   │   │   ├── requireAuth.ts
│   │   │   ├── validate.ts
│   │   │   ├── roleGuard.ts
│   │   │   └── errorHandler.ts
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── journals/
│   │   │   ├── sessions/              # AI chat sessions
│   │   │   ├── counsellors/
│   │   │   ├── coping/
│   │   │   └── escalation/
│   │   ├── services/
│   │   │   ├── email.service.ts
│   │   │   ├── cron.service.ts
│   │   │   └── aiProxy.service.ts     # Proxy calls to Python FastAPI
│   │   ├── sockets/
│   │   │   └── index.ts
│   │   └── utils/
│   │       ├── jwt.ts
│   │       ├── encryption.ts          # AES-256-GCM
│   │       ├── ownershipCheck.ts
│   │       └── tokenCompare.ts
│   ├── postman/
│   ├── .env.example
│   └── package.json
│
├── backend-python/                    # FastAPI AI service
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routers/
│   │   │   ├── chat.py                # LLM conversation
│   │   │   ├── sentiment.py           # Sentiment analysis
│   │   │   ├── coping.py              # RAG exercise recommendations
│   │   │   └── escalation.py         # Crisis keyword detection
│   │   ├── services/
│   │   │   ├── llm_service.py
│   │   │   ├── sentiment_service.py
│   │   │   ├── rag_service.py
│   │   │   └── escalation_service.py
│   │   └── models/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
│
└── docs/
    ├── PRD.md                         # This file
    └── API.md
```

---

## 5. Pages & Navigation

Based on the pages diagram, HealyMate has the following page structure:

```
pages/
├── privacy policy
├── about us
├── home/
│   ├── header
│   └── hero
└── contact us
```

### Public Pages

#### `/` — Home

**Purpose:** Marketing landing page to convert visitors to sign-ups.

**Components:**
- `Header` — Logo, nav links (About, Contact), CTA button (Get Started)
- `Hero` — Headline, subheadline, animated illustration, CTA buttons (Sign Up Free / Watch Demo)
- Features Section — Cards highlighting journaling, AI chat, coping tools
- How It Works — 3-step explainer
- Testimonials — User quotes / ratings
- Pricing Teaser — Free vs Pro tier comparison
- Footer — Links, social, legal

**Hero Copy:**
> *"Your mental wellness companion. Always listening, always here."*

---

#### `/about` — About Us

**Purpose:** Build trust, explain the mission, team, and clinical advisory.

**Sections:**
- Mission statement
- Founding story
- Clinical advisory board (if applicable)
- Privacy-first commitment
- Team cards

---

#### `/contact` — Contact Us

**Purpose:** Support inquiries, press, partnerships.

**Sections:**
- Contact form (name, email, subject, message)
- Support email link
- FAQ accordion

---

#### `/privacy-policy` — Privacy Policy

**Purpose:** Legal compliance (GDPR, CCPA), user trust.

**Sections:**
- Data collected
- How data is used
- Encryption and storage practices
- User rights (export, deletion)
- Cookie policy
- Contact for privacy requests

---

### Auth Pages

#### `/login`
- Email + password form
- "Forgot password" link
- Link to register

#### `/register`
- Name, email, password fields
- Accept Terms + Privacy Policy checkbox
- Email verification flow

#### `/forgot-password`, `/reset-password`
- Password reset via email token

---

### Dashboard Pages (Protected)

#### `/dashboard`
- Mood overview card (today's mood, 7-day trend chart)
- Quick journal entry button
- Today's coping strategy recommendation
- Upcoming counsellor session (if booked)
- Streak counter

#### `/journal`
- Rich text editor (TipTap)
- Voice-to-text toggle (Whisper)
- Mood selector (emoji / slider)
- Past entries list with sentiment tags
- Export to Markdown/JSON

#### `/chat`
- AI conversational agent interface
- Streaming responses
- Session history sidebar
- Crisis detection banner (if triggered)

#### `/coping`
- Recommended exercises (RAG-powered)
- Categories: Breathing, Grounding, CBT, Journaling prompts
- Mark as favourite / completed

#### `/counsellors`
- Browse counsellor profiles
- Filter by specialty, language, availability
- Book a session (Calendar widget)
- Past session history

#### `/settings`
- Profile (name, avatar, timezone)
- Notification preferences (email, push)
- Privacy (data export, account deletion)
- Subscription & billing
- Dark / Light theme toggle

---

## 6. Feature Modules

### 6.1 Journaling System

**Purpose:** Encrypted private journaling with mood tracking and voice input.

**Requirements:**

- Rich text editor (TipTap) with formatting toolbar
- Mood selector (1–10 scale or emoji 5-point scale) attached to each entry
- Client-side AES-256-GCM encryption before storage (SQLite option for offline; Firebase Firestore for cloud sync with user consent)
- File format: Markdown/JSON export to prevent vendor lock-in
- Voice transcription: Whisper API (online) or Vosk (offline, privacy-first option)
- Entry tagging (user-defined tags)
- Search across journal entries (client-side, encrypted index)
- Sentiment is sent to Python AI service after save (anonymised, not the raw text)

**API Endpoints (Node.js):**

| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/journals` | Create encrypted journal entry |
| GET | `/api/v1/journals` | List entries (paginated, metadata only) |
| GET | `/api/v1/journals/:id` | Fetch + decrypt single entry |
| PATCH | `/api/v1/journals/:id` | Update entry |
| DELETE | `/api/v1/journals/:id` | Soft-delete entry |
| GET | `/api/v1/journals/export` | Export all entries as JSON/Markdown |

---

### 6.2 Conversational AI and Sentiment

**Purpose:** AI-powered supportive conversation with real-time sentiment tracking.

**Requirements:**

- Backend: FastAPI (Python) serving LLM models
- LLM Integration: OpenAI GPT API or Google Gemini API for natural conversation
- Sentiment Analysis: Hugging Face Transformers (pre-trained models like BERT) — run per-message, track over session
- Pattern Detection: scikit-learn for time-series sentiment tracking across sessions
- Multi-agent Orchestration: LangChain routing between specialised therapeutic agents (CBT module, SFBT module, general support)
- Streaming responses via Server-Sent Events (SSE) or WebSocket
- Session context window management (last N turns)
- Conversation history stored in MongoDB (Node.js) after session ends

**API Endpoints (Python FastAPI):**

| Method | Path | Description |
|---|---|---|
| POST | `/ai/chat/message` | Send message, receive streamed AI response |
| GET | `/ai/chat/sentiment/:sessionId` | Retrieve sentiment timeline for session |
| POST | `/ai/sentiment/analyze` | One-off sentiment analysis of text |

---

### 6.3 Coping Strategies

**Purpose:** Serve context-aware, evidence-based coping exercises.

**Requirements:**

- Frontend: React.js for interactive UI components
- UI Library: StreamUI for rapid prototyping (alternative lightweight option)
- Visualisation: Chart.js or D3.js for mood trend graphs and analytics
- RAG Integration: LangChain + Vector DB (Pinecone/Chroma) for context-aware exercise recommendations based on current mood and journal history
- Exercise categories: Breathing (box breathing, 4-7-8), Grounding (5-4-3-2-1), CBT exercises, Journaling prompts, Movement suggestions
- User can mark exercises as favourite or completed
- Completion tracking feeds into streak / gamification system

**API Endpoints (Node.js + Python):**

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/coping/recommended` | Get RAG-powered recommendations |
| GET | `/api/v1/coping/exercises` | Browse all exercises (paginated) |
| POST | `/api/v1/coping/exercises/:id/complete` | Mark exercise as completed |
| POST | `/api/v1/coping/exercises/:id/favourite` | Toggle favourite |
| GET | `/ai/coping/recommend` | Python RAG endpoint (called by Node proxy) |

---

### 6.4 Privacy and Safety

**Purpose:** Ensure all user data is handled with clinical-grade privacy and security.

**Requirements:**

- Encryption: AES-256-GCM for local/stored data; TLS 1.3 for data in transit
- Authentication: bcrypt for password hashing (cost factor ≥ 10)
- Compliance Framework: HIPAA-aligned logging architecture (incident response ready)
  - Audit log: structured JSON logs (anonymised) stored in PostgreSQL or MongoDB
  - Logs never contain passwords, raw tokens, API keys, or unmasked PII
- On-Device Processing: Transformers.js or ONNX Runtime for browser-side inference (privacy-first option) — enables offline sentiment scoring without sending data to server
- Data Portability: `GET /api/v1/users/me/export` (GDPR Article 20)
- Account Deletion: requires confirmation text, soft-deletes with 30-day recovery window, then hard-deletes
- Cookie policy: only HttpOnly, Secure, SameSite=Strict cookies for session

**Security Layers:**

```
Request → TLS 1.3 → helmet() → CORS allowlist → express-rate-limit
       → express-mongo-sanitize → Zod validation → requireAuth (JWT)
       → assertOwnership() → Controller → AES-256-GCM encrypt → MongoDB
```

---

### 6.5 Escalation Workflow

**Purpose:** Detect crisis signals and connect users to appropriate resources.

**Requirements:**

- Keyword Monitoring: Python (regex + ML classifier) with pre-defined crisis phrase patterns (suicidality, self-harm, abuse disclosures)
- Triage levels: Level 1 (mild distress) → coping suggestion; Level 2 (moderate) → counsellor prompt; Level 3 (crisis) → emergency resources banner + option to call/text crisis line
- Audit Logging: structured JSON logs (anonymised — no raw journal text) stored in MongoDB
- Deployment: Docker containerisation for consistent staging/production environments
- CI/CD: GitHub Actions for automated testing and deployment
- Counsellor alert (optional, Pro tier): notify assigned counsellor if user consents
- False-positive mitigation: user can dismiss non-crisis flags with a single click

**API Endpoints (Python FastAPI):**

| Method | Path | Description |
|---|---|---|
| POST | `/ai/escalation/check` | Check text for crisis signals |
| GET | `/api/v1/escalation/logs` | Admin: retrieve anonymised escalation log |

---

### 6.6 Counsellors

**Purpose:** Professional counsellor directory and booking system (Premium tier).

**Requirements:**

- Counsellor profiles: name, photo, specialties, languages, qualifications, availability calendar
- Booking: calendar widget, time slot selection, confirmation email
- Video sessions: embedded video call (Whereby / Daily.co embed, v2)
- Reviews: post-session rating (1–5 stars + optional text)
- Real-time chat via Socket.io (JWT-authenticated rooms)
- Counsellor dashboard (separate role: `counsellor`) to manage bookings and session notes

---

## 7. API Architecture

### Service Communication

```
Client (Next.js)
      │
      ├── REST + WebSocket ──► Node.js Express API  ──► MongoDB Atlas
      │                              │
      │                              └── HTTP proxy ──► Python FastAPI
      │                                                     │
      │                                                     ├── OpenAI / Gemini
      │                                                     ├── HuggingFace
      │                                                     └── Vector DB
      │
      └── SSE (streaming) ──────────────────────────► Python FastAPI (direct)
```

### Standard Response Shapes

**Success:**
```json
{
  "success": true,
  "data": { }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "fields": { "fieldName": ["Validation message"] }
  }
}
```

**Paginated:**
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

### Error Code Reference

| HTTP | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Zod failed |
| 400 | `INVALID_REQUEST` | Logically invalid |
| 401 | `UNAUTHORIZED` | No token |
| 401 | `TOKEN_EXPIRED` | Expired access token |
| 401 | `TOKEN_INVALID` | Tampered token |
| 401 | `REFRESH_TOKEN_INVALID` | Rotated or missing |
| 403 | `FORBIDDEN` | Wrong role |
| 404 | `NOT_FOUND` | Resource missing or wrong owner |
| 409 | `CONFLICT` | Duplicate unique field |
| 429 | `RATE_LIMIT_EXCEEDED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unhandled server error |

---

## 8. Database Schema

### Users Collection

```typescript
{
  _id: ObjectId,
  name: string,
  email: string,          // unique, lowercase
  passwordHash: string,   // bcrypt, never returned in API
  role: 'user' | 'counsellor' | 'admin',
  emailVerified: boolean,
  refreshTokenHash: string | null,
  refreshTokenExpiresAt: Date | null,
  loginAttempts: number,
  lockUntil: Date | null,
  timezone: string,       // e.g. "Asia/Kolkata"
  theme: 'light' | 'dark',
  notificationPrefs: {
    emailReminders: boolean,
    pushNotifications: boolean,
    reminderTime: string,  // "HH:mm"
  },
  subscription: 'free' | 'pro' | 'enterprise',
  isDeleted: boolean,
  deletedAt: Date | null,
  createdAt: Date,
  updatedAt: Date,
}
```

### JournalEntries Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,         // ref: Users
  encryptedContent: string, // AES-256-GCM encrypted
  iv: string,               // Encryption IV
  moodScore: number,        // 1–10
  tags: string[],
  voiceTranscript: boolean, // true if entry came from voice
  sentimentSummary: {
    score: number,          // -1 to 1 (from Python service, anonymised)
    label: 'positive' | 'neutral' | 'negative',
  } | null,
  isDeleted: boolean,
  createdAt: Date,
  updatedAt: Date,
}
```

### AISessions Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  messages: [{
    role: 'user' | 'assistant',
    content: string,
    sentimentScore: number | null,
    timestamp: Date,
  }],
  overallSentiment: number | null,
  escalationTriggered: boolean,
  escalationLevel: 1 | 2 | 3 | null,
  agentType: 'general' | 'cbt' | 'sfbt',
  createdAt: Date,
  updatedAt: Date,
}
```

### CopingExercises Collection

```typescript
{
  _id: ObjectId,
  title: string,
  description: string,
  category: 'breathing' | 'grounding' | 'cbt' | 'journaling' | 'movement',
  durationMinutes: number,
  steps: string[],
  tags: string[],
  embeddingId: string | null,  // Vector DB reference
  createdAt: Date,
}
```

### UserCopingProgress Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  exerciseId: ObjectId,
  status: 'completed' | 'favourited',
  completedAt: Date | null,
  createdAt: Date,
}
```

### Counsellors Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,           // ref: Users (role = counsellor)
  bio: string,
  specialties: string[],
  languages: string[],
  qualifications: string[],
  photoUrl: string,
  availability: [{
    dayOfWeek: number,        // 0–6
    startTime: string,        // "HH:mm"
    endTime: string,
  }],
  rating: number,
  reviewCount: number,
  isVerified: boolean,
  createdAt: Date,
}
```

### Sessions (Counsellor Bookings) Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,
  counsellorId: ObjectId,
  scheduledAt: Date,
  durationMinutes: number,
  status: 'booked' | 'completed' | 'cancelled' | 'no_show',
  meetingUrl: string | null,
  userNotes: string | null,
  counsellorNotes: string | null,  // Encrypted
  rating: number | null,
  review: string | null,
  createdAt: Date,
}
```

### EscalationLogs Collection

```typescript
{
  _id: ObjectId,
  userId: ObjectId,           // anonymised in exports
  sessionId: ObjectId | null,
  triggerSource: 'journal' | 'chat',
  level: 1 | 2 | 3,
  keywordMatch: string[],     // pattern names, not raw text
  actionTaken: 'suggestion_shown' | 'counsellor_prompted' | 'crisis_banner_shown',
  dismissed: boolean,
  createdAt: Date,
}
// TTL index: auto-purge after 90 days
```

---

## 9. Authentication & Security

### Auth Flow — Email/Password Only

```
Register:
  POST /api/v1/auth/register
  → validate email uniqueness
  → hash password (bcrypt, cost 10+)
  → create user
  → send verification email (Nodemailer)
  → return { success: true }

Login:
  POST /api/v1/auth/login
  → validate credentials
  → check lockout (5 failed attempts → 15min lock)
  → sign accessToken (15min) + refreshToken (7d)
  → hash refreshToken, store in user doc
  → set refreshToken in HttpOnly; Secure; SameSite=Strict cookie
  → return { accessToken } in JSON body

Refresh:
  POST /api/v1/auth/refresh
  → read refresh cookie
  → compare hash (crypto.timingSafeEqual)
  → rotate: issue new pair, invalidate old
  → breach detection: if old token reused after rotation → revoke all sessions

Logout:
  POST /api/v1/auth/logout
  → clear refresh cookie
  → null refreshTokenHash in user doc
```

### JWT Standards

| Token | Expiry | Transport | Storage |
|---|---|---|---|
| Access Token | 15 minutes | `Authorization: Bearer` header | In-memory (tokenStore.ts) |
| Refresh Token | 7 days | `HttpOnly; Secure; SameSite=Strict` cookie | Never in localStorage |

### Middleware Stack Order

```
1. Sentry requestHandler
2. helmet()
3. cors({ origin: allowlist, credentials: true })
4. express.json({ limit: '10kb' })
5. express-mongo-sanitize()
6. morgan (dev only)
7. globalRateLimit (100 req/min per IP)
8. authRateLimit on /auth routes (10 req/min)
9. Route handlers
10. Sentry errorHandler
11. Central errorHandler
```

### Security Checklist

- All secrets in `.env` — zero secrets hardcoded
- Env validated with Zod at startup — crash on bad config
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` are different, each ≥ 64 chars
- `ENCRYPTION_KEY` is 32 random bytes (64 hex chars)
- Passwords hashed with bcrypt (cost ≥ 10)
- Journal content encrypted with AES-256-GCM before MongoDB storage
- `assertOwnership()` used in every controller — always 404, never 403
- `crypto.timingSafeEqual()` for all token comparisons
- NoSQL injection: `express-mongo-sanitize` + Mongoose typed queries
- Rate limiting: global API + strict auth routes
- GDPR: data export endpoint + soft-delete + hard-delete after 30 days
- Sentry `beforeSend` configured to scrub PII from error payloads
- `npm audit` passing (zero high/critical) before each deployment
- HTTPS enforced; HTTP redirects to HTTPS in production

---

## 10. Environment Variables

### Backend Node.js — `.env.example`

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/healymate

# JWT
JWT_ACCESS_SECRET=replace_with_64_char_hex
JWT_REFRESH_SECRET=replace_with_different_64_char_hex
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Frontend URL
CLIENT_URL=http://localhost:3000
CORS_ORIGINS=http://localhost:3000

# Encryption
ENCRYPTION_KEY=replace_with_64_char_hex

# Email
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=your_smtp_api_key
EMAIL_FROM=noreply@healymate.com

# Python AI Service
AI_SERVICE_URL=http://localhost:8000
AI_SERVICE_API_KEY=internal_shared_secret

# Monitoring
SENTRY_DSN=https://your_sentry_dsn_here
```

### Backend Python — `.env.example`

```env
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...
PINECONE_API_KEY=your_pinecone_key
PINECONE_ENVIRONMENT=us-east-1
HUGGINGFACE_MODEL=distilbert-base-uncased-finetuned-sst-2-english
NODE_API_SECRET=internal_shared_secret
ENVIRONMENT=development
```

### Frontend — `.env.example`

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
NEXT_PUBLIC_APP_NAME=HealyMate
NEXT_PUBLIC_SENTRY_DSN=https://your_frontend_sentry_dsn
```

---

## 11. Design System

### Brand Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-primary` | `#2E3311` | Primary dark olive — buttons, accents |
| `--color-primary-light` | `#4A5218` | Hover states |
| `--color-primary-muted` | `#8A9453` | Subtle backgrounds |
| `--color-surface-dark` | `#1A1E09` | Dark theme background |
| `--color-surface-light` | `#F5F6EE` | Light theme background |
| `--color-text-dark` | `#F0F1E8` | Text on dark backgrounds |
| `--color-text-light` | `#1C2008` | Text on light backgrounds |
| `--color-accent` | `#C8D96F` | Highlights, tags, badges |
| `--color-danger` | `#E05C5C` | Errors, crisis alerts |
| `--color-success` | `#5CA668` | Positive confirmations |
| `--color-warning` | `#E0A84A` | Level 1/2 escalation |

### Tailwind Config Extension

```typescript
// tailwind.config.ts
theme: {
  extend: {
    colors: {
      primary: {
        DEFAULT: '#2E3311',
        light: '#4A5218',
        muted: '#8A9453',
      },
      accent: '#C8D96F',
      surface: {
        dark: '#1A1E09',
        light: '#F5F6EE',
      }
    },
    fontFamily: {
      sans: ['Inter', 'system-ui', 'sans-serif'],
      display: ['Fraunces', 'serif'],  // Headlines
    }
  }
}
```

### Component Design Principles

- All interactive elements have a minimum 44×44px tap target
- Focus rings use `ring-2 ring-primary ring-offset-2`
- Animations: `transition-all duration-200 ease-in-out`
- Dark/light mode via `class="dark"` on `<html>` element (Tailwind `darkMode: 'class'`)
- Border radius: `rounded-xl` for cards, `rounded-full` for pills/avatars
- Shadow: `shadow-sm` default, `shadow-md` for modals/dropdowns

---

## 12. Non-Functional Requirements

### Performance

| Metric | Target |
|---|---|
| First Contentful Paint (FCP) | < 1.5s |
| Largest Contentful Paint (LCP) | < 2.5s |
| API response time (p95) | < 300ms |
| AI chat first token (TTF) | < 1.5s |
| Uptime | 99.5% |

### Scalability

- Horizontal scaling on Railway/Render via Docker containers
- MongoDB Atlas auto-scaling clusters
- Stateless Node.js API (JWT-based, no server-side session)
- Python AI service is independently scalable

### Accessibility

- WCAG 2.1 Level AA compliance
- All images have `alt` text
- Form fields have associated `<label>` elements
- Keyboard navigable throughout
- Screen reader tested (NVDA / VoiceOver)

### Privacy

- GDPR Article 17: Right to erasure — implemented via soft-delete + 30-day hard-delete cron
- GDPR Article 20: Data portability — `GET /api/v1/users/me/export`
- No third-party advertising or tracking pixels
- Analytics (if any): self-hosted Plausible or privacy-respecting alternative

### Reliability

- Health checks: `GET /health` (liveness) and `GET /ready` (readiness with DB check)
- Sentry error monitoring on both Node.js and Python services
- Automated backups on MongoDB Atlas (daily snapshots, 7-day retention)
- Circuit breaker on Python AI service calls (fallback: static coping suggestions)

---

## 13. Milestones & Delivery Plan

### Phase 1 — Foundation (Weeks 1–3)

- Repository setup (monorepo, .env.example, .gitignore, CI)
- Database schema + migrations
- Auth module: register, login, refresh, logout, email verification
- User profile CRUD
- Home, About, Contact, Privacy Policy pages (static)
- Design system + Tailwind config

### Phase 2 — Core Features (Weeks 4–7)

- Journaling system (encrypted entries, mood tracking, export)
- Python FastAPI service with sentiment analysis endpoint
- AI Chat interface (streaming, session history)
- Basic coping exercises library (static seed data)
- Dashboard with mood trend chart

### Phase 3 — Intelligence Layer (Weeks 8–10)

- LangChain multi-agent orchestration (CBT, SFBT)
- RAG integration for coping recommendations (Vector DB setup)
- Escalation workflow (keyword detection, tiered alerts, crisis banner)
- Pattern detection across sessions (scikit-learn)

### Phase 4 — Counsellors & Monetisation (Weeks 11–14)

- Counsellor profile system + booking calendar
- Socket.io real-time counsellor chat
- Subscription tiers (Free / Pro) — Stripe integration
- Push notifications (VAPID / Web Push)

### Phase 5 — Hardening & Launch (Weeks 15–16)

- Full security audit against checklist (Sections 9 + Blueprint Section 6)
- `npm audit` clean; Python `pip audit` clean
- Load testing
- GDPR data export + deletion flows tested
- Postman collection finalized and committed
- Production deployment (Vercel + Railway + MongoDB Atlas)
- Monitoring dashboards (Sentry + Uptime)

---

*Built with care for mental wellness. HealyMate — your companion, always.*
