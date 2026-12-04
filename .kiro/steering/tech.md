---
inclusion: always
---
# Tech Stack & Working Rules

## Stack (single Next.js app, NOT a monorepo)
- Next.js (App Router) + TypeScript strict, `src/` dir
- Tailwind CSS (design tokens as CSS variables) — no heavy UI libraries
- Prisma + **SQLite** (`file:./dev.db`); Prisma has no enums on SQLite -> use `String` columns + Zod/TS union validation
- Zod for all input validation
- Auth: simple credentials auth, `bcryptjs` + `jose` signed JWT in httpOnly cookie. NO Auth.js/NextAuth (token-expensive).
- Charts: plain CSS/SVG bars. Map: designed SVG placeholder labeled "Demo map" (no map library at first).
- Uploads: local `uploads/` dir outside `public/`, served via authorized route.
- Package manager: npm.

## Structure
```
src/
  app/
    (auth)/login, register
    street/...    cyber/...          # thin route files per domain
    api/...                          # THIN handlers -> call src/server
  domains/street.ts  cyber.ts  index.ts   # DomainConfig (all domain differences live here)
  components/
    ui/        # Button, Card, Badge, Table, Timeline, EmptyState, Toast, ConfirmDialog, Field
    incidents/ # IncidentForm, IncidentList, IncidentDetail, StatusBadge, Filters, StaffPanel
    shell/     # AppShell, Nav (takes items from DomainConfig)
  server/      # services: incidents, workflow, notifications, analytics, audit, auth, uploads
  lib/         # db.ts, session.ts, validators.ts, errors.ts
prisma/schema.prisma  prisma/seed.ts
```

## Hard rules
1. NO `if (domain === "street")` scattered in UI. Differences go in `src/domains/*` config + small domain-specific panels.
2. Business logic in `src/server/*` services. Components are presentational. API handlers only: parse -> authorize -> call service -> return.
3. Server enforces auth, ownership, role, valid status transitions. Never trust client role/reporterId/status.
4. Every status change/assignment/note writes an `IncidentEvent` (audit). Timeline UI renders from events.
5. Consistent error shape: `{ error: { code, message } }`. No stack traces to client.
6. List endpoints paginated + filterable.

## Token-saving behavior (free tier!)
- Do NOT re-read files you just wrote. Do NOT print whole files back in chat.
- Make small, targeted edits; avoid rewriting entire files.
- One phase at a time; stop after each phase with a 3-line summary. Don't add unrequested features.
- Don't install extra dependencies without need. Reuse shared components instead of duplicating pages.
- Run `npx tsc --noEmit` and `npm run build` at phase end only, not after each edit.
- Ask me before big decisions rather than guessing and rebuilding.
