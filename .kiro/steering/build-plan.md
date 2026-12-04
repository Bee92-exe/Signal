---
inclusion: manual
---
# Build Plan (use in chat: `#build-plan`) — do ONE phase per session, then stop

Seed accounts (demo only, tell me the credentials at the end): reporter@example.test, reviewer@example.test, responder@example.test, admin@example.test (password `demo1234`).

## Phase 0 — Scaffold
`npx create-next-app@latest . --ts --tailwind --app --src-dir --eslint --use-npm`; add `prisma @prisma/client zod bcryptjs jose`; create schema (see `#workflow-and-data`), `.env.example`, `lib/db.ts`.

## Phase 1 — Foundation
Design tokens, AppShell + Nav from DomainConfig (`src/domains/street.ts`, `cyber.ts`), landing page choosing StreetSignal/CyberSignal, auth (register/login/logout/me, session helper, role guard, protected routes), seed script with demo users + demo incidents (SS-2045..2048, CS-1029..1032, `isDemo=true`).

## Phase 2 — Shared incident engine (most important)
`server/incidents` (create w/ reference code, list/filter/paginate, get with visibility rules), `server/workflow` (transition table + audit + notification in a transaction), `server/notifications`; shared UI: StatusBadge, Timeline, Filters, IncidentList, IncidentForm, IncidentDetail, StaffPanel, Notifications page. Staff APIs: assign, status, request-information, internal-notes.

## Phase 3 — StreetSignal screens
Overview, report form (+ review step + confirmation), my reports, detail, Demo map placeholder, staff Review Queue. 

## Phase 4 — CyberSignal screens
Overview, report form with safety warning, safe evidence display (escaped text, no auto-links), triage queue/split view, Security Guidance page, curated demo Threat Feed (labeled).

## Phase 5 — Polish
Analytics (shared page, CSS bars), responsive pass, loading/error/empty/success states, keyboard focus + contrast, upload validation, remove dead buttons, README with run steps + demo script (3-5 min: intro -> street reporter -> street staff -> cyber reporter -> cyber staff -> show shared code -> close).

## Done when
- [ ] Both apps share auth, roles, lifecycle service, StatusBadge, Timeline, Filters, IncidentForm
- [ ] Status change -> audit event + reporter notification
- [ ] Authorization enforced server-side; internal notes never reach reporters
- [ ] Street: location typed without browser permission; Cyber: warning shown, URLs never opened
- [ ] Responsive; fictional demo data labeled; no fake integrations
- [ ] `npx tsc --noEmit` and `npm run build` pass
Final report: what is complete / mocked / remaining, shared components list, how to run.
