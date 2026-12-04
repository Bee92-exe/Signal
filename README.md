# Signal — Dual Incident Command Platform

**Signal** powers two domain-specific incident reporting applications from one shared architecture:
- **StreetSignal** (`/street`) — civic road and public-space hazard reporting with tactical mapping.
- **CyberSignal** (`/cyber`) — digital threat and phishing reporting with safe evidence handling.

## Split Deployment Architecture

- **Frontend (`/`):** Next.js 16 (App Router) + Tailwind CSS v4 — deployable on **Vercel** or **Netlify**.
- **Backend (`/backend`):** Standalone Express + TypeScript + Prisma 7 API server — deployable on **Railway**.
- **Database:** **PostgreSQL** on **Railway**.

---

## Local Development

### 1. Backend (`/backend`)
```bash
cd backend
cp .env.example .env
# Set DATABASE_URL, SESSION_SECRET, FRONTEND_ORIGINS, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### 2. Frontend (`/`)
```bash
cp .env.example .env
# Set NEXT_PUBLIC_API_URL and BACKEND_URL (http://localhost:4000 locally)
npm install
npm run dev
```

---

## Production Deployment

### Railway (PostgreSQL + Backend API)
1. Provision a **PostgreSQL** database service in your Railway project.
2. Create a service from this GitHub repo with **Root Directory** set to `backend` (Railway reads `backend/railway.json`).
3. Set environment variables on the Railway backend service:
   - `DATABASE_URL` → linked to Railway PostgreSQL
   - `SESSION_SECRET` → long random secret string
   - `FRONTEND_ORIGINS` → your Vercel/Netlify URL (e.g. `https://your-app.vercel.app`)
   - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` → for initial admin bootstrap via `npm run db:seed`

### Vercel / Netlify (Frontend)
1. Import the repository root (`/`) into **Vercel** (or Netlify).
2. Set environment variables:
   - `NEXT_PUBLIC_API_URL` → your Railway backend public URL (`https://...up.railway.app`)
   - `BACKEND_URL` → same Railway backend public URL
3. Deploy.
