# Signal — Dual Incident Command Platform

**Signal** is a unified, dark-glass incident reporting and triage platform that powers two domain-specific applications from a single shared architecture:

- **StreetSignal (`/street`)** — civic road, lighting, flooding, obstruction, and public-space hazard reporting with tactical mapping.
- **CyberSignal (`/cyber`)** — digital threat, phishing, suspicious URL, impersonation, and account-security reporting with safe plain-text evidence handling.

---

## Project Overview & Vision

Organizations and communities frequently manage physical public-space hazards and digital security incidents in disconnected tools. This fragmentation duplicates workflow logic, fragments user notifications, and creates inconsistent triage experiences.

Signal solves this by separating **shared incident-management infrastructure** (authentication, role-based access control, lifecycle state machine, audit timelines, notifications, and analytics) from **domain-specific configuration** (`src/domains/street.ts` and `src/domains/cyber.ts`). Extending Signal to a new domain requires adding a `DomainConfig` definition, plus the matching frontend type and backend validation changes, rather than rebuilding core workflow code.

---

## Problem Statement

1. **Fragmented reporting channels:** Residents and employees often do not know where to report physical hazards versus digital threats.
2. **Opaque status tracking:** Reporters rarely receive structured updates or clear audit timelines once a report is submitted.
3. **Unsafe cyber evidence handling:** General-purpose forms can turn malicious URLs into clickable links or fail to warn reporters against submitting sensitive credentials.

Signal addresses these gaps with domain-tailored intake forms, role-gated staff triage queues, immutable `IncidentEvent` audit trails, and strict plain-text rendering for untrusted digital indicators.

---

## Key Features

- **Dual-Domain Workspaces (`StreetSignal` & `CyberSignal`):**
  - Config-driven navigation, categories, severity guidance, intake fields, and reference prefixes (`SS-*` for StreetSignal, `CS-*` for CyberSignal).
  - Obsidian dark-glass UI (`DESIGN.md`) with domain-specific accents (Mint-Teal for civic operations, Violet-Cyan for security operations).
- **Role-Based Access Control (RBAC):**
  - Supports `reporter`, `reviewer`, `responder`, and `admin` roles enforced server-side in Express middleware and services.
- **Incident Lifecycle & Audit Timeline:**
  - Status workflow: `NEW` → `UNDER_REVIEW` → `NEEDS_INFORMATION` / `INFORMATION_RECEIVED` → `ASSIGNED` → `IN_PROGRESS` → `RESOLVED` / `REJECTED` / `DUPLICATE`.
  - Public updates and staff-only internal notes (`IncidentUpdate`), plus automatic `IncidentEvent` audit entries.
- **Domain-Specific Views:**
  - **StreetSignal:** Overview KPIs, hazard submission form, interactive Tactical Map, My Reports, Staff Review Queue, Assignments, Analytics, and Role Administration.
  - **CyberSignal:** Security overview, incident submission with credential-safety warnings, Threat Feed with search/severity filters and awareness advisories, Security Guidance, My Reports, Staff Triage Queue, Assignments, Analytics, and Role Administration.
- **Notifications & Analytics:**
  - Unread notification badge in navigation, notification feed with mark-as-read (`PATCH /api/notifications`), and domain analytics summaries (`GET /api/analytics/summary`).
- **Session & Auth UX:**
  - Synchronized JWT session handling (`signal_token` cookie + `localStorage`), protected-route middleware, auth-aware Home directory (hides login/signup CTAs when signed in and displays active session controls), server-side redirection away from `/login` and `/register` for authenticated users, safe redirect path sanitization, and password visibility toggles (`Eye` / `EyeOff`) on login and registration forms.

---

## Tech Stack

### Frontend (`/`)
- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI Library:** React 19, TypeScript 5
- **Styling:** Tailwind CSS v4 (`@tailwindcss/turbopack`)
- **Icons:** `lucide-react`

### Backend (`/backend`)
- **Runtime & Framework:** Node.js, Express 5, TypeScript 5
- **ORM & Database:** Prisma 7 (`@prisma/adapter-pg`) + PostgreSQL (`pg`)
- **Auth & Security:** `jose` (HS256 JWT), `bcryptjs`, `cors`
- **Validation:** `zod`

### Deployment Targets
- **Frontend:** Vercel or Netlify (`.vercelignore` excludes `/backend`)
- **Backend & PostgreSQL:** Railway (`backend/railway.json`)

---

## System Architecture

Signal uses a split frontend/backend architecture:

```text
Signal/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Auth-aware Home directory (StreetSignal / CyberSignal)
│   │   ├── (auth)/
│   │   │   ├── login/                # Server session guard + LoginForm
│   │   │   └── register/             # Server session guard + RegisterForm
│   │   ├── street/                   # StreetSignal routes (overview, report, map, my-reports, notifications, incidents/[id], staff/*)
│   │   └── cyber/                    # CyberSignal routes (overview, report, threat-feed, security-guidance, my-reports, notifications, incidents/[id], staff/*)
│   ├── components/
│   │   ├── shell/                    # AppShell, Nav, HomeSessionBar
│   │   ├── signal/                   # Domain overview, list, detail, form, triage, analytics, admin views
│   │   └── ui/                       # GlassPrimitives, PasswordInput, IncidentTimeline, TacticalMap
│   ├── domains/                      # DomainConfig definitions (index.ts, street.ts, cyber.ts)
│   ├── lib/
│   │   ├── api.ts                    # Client fetch wrapper, token cookie/storage sync, redirect sanitizer
│   │   └── auth.ts                   # Server-side cookie reader & /api/auth/me session verification
│   └── middleware.ts                 # Edge protection for /street/* and /cyber/*
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma             # User, Incident, IncidentAttachment, IncidentUpdate, IncidentEvent, Notification, Counter
│   │   └── seed.ts                   # Admin bootstrap and domain reference counters
│   └── src/
│       ├── index.ts                  # Express app, /health, auth, incidents, staff, notifications, analytics routes
│       ├── lib/                      # db, jwt, validators, errors
│       ├── middleware/               # requireAuth, requireStaff
│       └── services/                 # Incident lifecycle & admin business logic
├── .env.example
└── backend/.env.example
```

---

## Installation & Setup

### Prerequisites
- Node.js 20.19+, 22.12+, or 24+, and npm
- A running PostgreSQL instance

### 1. Clone the repository

```bash
git clone https://github.com/Bee92-exe/Signal.git
cd Signal
```

### 2. Install dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies (from repository root)
cd ..
npm install
```

---

## Environment Variable Configuration

Never commit `.env` files or real credentials. Copy the provided example templates and fill in your values.

### Backend (`backend/.env` from `backend/.env.example`)

```env
PORT=4000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/signal"
SESSION_SECRET="replace-with-a-long-random-secret"
FRONTEND_ORIGINS="http://localhost:3000"
ADMIN_NAME="Admin Name"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="set-strong-password-before-seeding"
```

### Frontend (`.env.local` or `.env` from `.env.example`)

```env
NEXT_PUBLIC_API_URL="http://localhost:4000"
BACKEND_URL="http://localhost:4000"
```

---

## Running Locally

### 1. Prepare Database & Start Backend (`http://localhost:4000`)

```bash
cd backend
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

Verify the backend health endpoint at `http://localhost:4000/health`.

### 2. Start Frontend (`http://localhost:3000`)

In a second terminal from the repository root:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build & Lint Commands

```bash
# Frontend lint, typecheck, and production build (root directory)
npm run lint
npx tsc --noEmit
npm run build

# Backend Prisma client generation & TypeScript build (backend/ directory)
cd backend
npm run build
```

---

## Production Deployment

- **Backend & PostgreSQL (Railway):** Deploy the `backend` root directory (configured via `backend/railway.json` with `/health` healthcheck) alongside a Railway PostgreSQL service and set `DATABASE_URL`, `SESSION_SECRET`, `FRONTEND_ORIGINS`, `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
- **Frontend (Vercel / Netlify):** Deploy the repository root (`/`, with `/backend` excluded via `.vercelignore`) and set `NEXT_PUBLIC_API_URL` and `BACKEND_URL` to your deployed backend URL.

---

## Authentication & User Workflow

### Authentication Flow
1. **Sign up (`POST /api/auth/register`) or Sign in (`POST /api/auth/login`):**
   - Passwords are verified/hashed using `bcryptjs` on the Express backend, which returns a signed HS256 JWT (`7d` expiration) and user profile (`id`, `name`, `email`, `role`).
   - Password inputs on both `/login` and `/register` include an accessible eye/eye-off visibility toggle.
2. **Session Persistence:**
   - `setClientToken` stores the JWT in both `localStorage` and the `signal_token` cookie (`Path=/; SameSite=Lax`, plus `Secure` over HTTPS).
   - Server Components call `getSessionUser()` (`src/lib/auth.ts`), which reads the `signal_token` cookie and validates it against `GET /api/auth/me`.
3. **Route Protection & Redirect Behavior:**
   - `src/middleware.ts` protects `/street/*` and `/cyber/*` routes and redirects unauthenticated visitors to `/login?redirect=<target>`.
   - After login or registration, `sanitizeRedirectPath` ensures only safe internal non-auth paths are used (defaulting to `/`) before navigating so authenticated users land cleanly in the app without looping back to `/login`.
   - Authenticated users visiting `/login` or `/register` are redirected away on the server, and the `/` Home directory replaces `Sign in` / `Create account` links with the active user session bar and `Sign out` control.

### Incident Workflow
1. A `reporter` enters **StreetSignal** or **CyberSignal**, submits a hazard or security incident, and tracks updates/notifications.
2. `reviewer` / `responder` / `admin` staff triage incoming items in the queue, request additional info, assign owners, record internal or public notes, and transition statuses through resolution.
3. `admin` users can manage user roles from the **Administration** view.

---

## Current Implementation Status

- **Implemented:**
  - Split Next.js 16 frontend and Express 5 + Prisma 7 + PostgreSQL backend.
  - Registration, login, logout, `/api/auth/me` verification, protected route middleware, auth-aware Home directory, and password visibility toggles.
  - Full StreetSignal & CyberSignal reporter and staff flows, audit timelines, notifications, and analytics summaries.
  - Deployment configurations for Vercel/Netlify (frontend) and Railway (backend).
- **Important Notes / Scope:**
  - Attachment submissions validate file MIME type and size (max 5 MB) and persist attachment metadata in PostgreSQL (`IncidentAttachment`); binary object storage (e.g., S3/R2) is not wired yet.
  - Tactical map views and CyberSignal awareness advisories are clearly scoped for demonstration/triage visualization rather than live municipal dispatch or automated malware scanning.

---

## Future Improvements

- Object storage integration (e.g., S3-compatible bucket) for uploading and serving incident attachment binaries.
- Automated unit, integration, and end-to-end test suite covering auth redirects, RBAC permissions, and incident status transitions.
- Real-time notifications (WebSockets or SSE) and optional email alerts.
- Additional domain configurations (e.g., facilities or campus safety) leveraging `DomainConfig`.

---

## Contributing

Contributions are welcome via pull requests:

1. Fork the repository or create a feature branch from `main` (do not push directly to `main`).
2. Keep changes focused, preserve existing architecture and `DomainConfig` boundaries, and never commit secrets or `.env` files.
3. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` (plus `npm run build` inside `backend/`) before opening a pull request.

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
