---
inclusion: fileMatch
fileMatchPattern: "src/components/**"
---
# UI & Design Direction

Polished modern SaaS (not a generic admin template): strong type hierarchy, spacious, 8px rhythm, cards radius 12-16px, subtle borders, soft shadows, visible focus rings, responsive, loading/empty/error/success states, never color-only status (badge = color + text/icon).

## Tokens (globals.css `:root`; each domain overrides `--accent` via `data-theme`)
```
--surface-page:#F5F7FA; --surface-card:#FFFFFF; --text-primary:#172033; --text-secondary:#64748B; --border-subtle:#E2E8F0;
--status-new:#2563EB; --status-review:#D97706; --status-progress:#7C3AED; --status-resolved:#059669; --status-rejected:#64748B;
--radius-card:14px; --radius-control:10px; --space-unit:8px;
```
- **StreetSignal** (`data-theme="civic"`): navy/slate + warm off-white + teal/leaf-green accent. Approachable, community feel, map is meaningful.
- **CyberSignal** (`data-theme="security"`): midnight navy/charcoal + cool light surfaces + cyan or restrained violet accent. Calm, credible. NO hacker clichés/neon/matrix/skulls.

## Shared components (build once, reuse in both apps)
AppShell+Nav (items/icons from DomainConfig) · StatusBadge · SeverityBadge · Timeline (from IncidentEvent) · IncidentForm (common fields + domain extra fields) · IncidentList/Table + Filters · IncidentDetail + domain evidence panel · StaffPanel (assign/severity/status/internal note/request info) · StatCard (clickable filter) · EmptyState · Toast · ConfirmDialog.

## Screens (build real, responsive)
1. **Overview dashboard** — greeting + primary CTA; clickable stat cards (street: My Reports/Under Review/In Progress/Resolved; cyber: My Reports/Needs Info/Under Review/Closed); street: "Demo map" + recent reports; cyber: category bars + recent activity + security tip.
2. **Report form** — street: category, title, description, severity (explain "High" ≠ emergency dispatch), location text (+ optional "Use my location" only on click), optional photo, review step before submit. cyber: type, source platform, sender/site (optional), description, observedAt, optional evidence, warning banner, optional "already changed password/contacted provider" checkbox, review step.
3. **Confirmation** — shows reference ID (e.g. SS-2048) + link to detail.
4. **Incident detail (reporter)** — header with ref + status badge, details/evidence, status Timeline, public updates, "add info" box (only when eligible).
5. **Staff queue** — tabs/filters (status, severity, category/type, source), table; wide screens = split view (list left, detail right); small = dedicated detail page.
6. **Staff incident detail** — summary + evidence (escaped text) + review actions (assign, severity, status, save) + internal note + activity history. Every action writes an audit event.
7. **Analytics** — one page framework, domain charts (category, status, severity, over time; cyber: by source). Label "Demo data"; no fake-precision averages when data is small.
8. **Notifications** list with unread/read.

Nav — street: Overview, Report a Hazard, Incident Map, All Reports, My Reports, Notifications, Help/Safety Guidance, Profile (+staff: Review Queue, Assignments, Analytics, Administration). cyber: Overview, Report an Incident, Threat Feed (curated demo awareness feed, labeled), My Reports, Security Guidance, Notifications, Profile (+staff: Triage Queue, Assignments, Analytics, Administration).
