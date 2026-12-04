---
inclusion: always
---
# Signal — Product Summary (Kiroween hackathon)

One incident-management platform, two products sharing ONE engine:
- **StreetSignal** (`/street`): residents report road/public-space hazards (pothole, flooding, streetlight, obstruction, unsafe infrastructure, other).
- **CyberSignal** (`/cyber`): users report suspicious digital activity (phishing, suspicious URL, impersonation, attachment, account compromise, other).

Reporter submits -> staff triage/assign/update -> reporter sees status timeline + in-app notification.

## Roles (shared)
`reporter` (create/own reports, add requested info) · `reviewer` (triage, classify, request info, internal notes) · `responder` (progress, resolution notes) · `admin` (everything + users/audit).

## Boundaries (never violate)
- Reporting/workflow tool ONLY. No emergency dispatch, no real municipal/SIEM integration, no "verified threat" claims, no AI attribution, no live threat feeds.
- Label all mock things honestly ("Demo map", "Demo data"). No dead buttons: every control works or is visibly disabled/"coming soon".
- Never show reporter email/phone publicly. Internal notes are staff-only.
- Demo data fictional; use `example.com` / `example.test` only; no real malicious URLs.

## Priority rule (free-tier budget)
Finish ONE complete reporter->reviewer flow in BOTH apps (create -> review -> status change -> timeline + notification) BEFORE maps, analytics polish, animations.

## Success = a judge sees
Two distinct domain-specific UX, genuinely shared core (workflow, timeline, notifications, roles), extendable to a 3rd domain via config only.

More detail on demand: `#workflow-and-data`, `#ui-design`, `#build-plan` (manual steering).
