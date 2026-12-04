---
inclusion: fileMatch
fileMatchPattern: "src/server/**"
---
# Workflow, Data Model, API

## Statuses (stored as string) -> label
NEW=New · UNDER_REVIEW=Under Review · NEEDS_INFORMATION=Needs Information · INFORMATION_RECEIVED=Information Received · ASSIGNED=Assigned · IN_PROGRESS=In Progress · RESOLVED=Resolved · REJECTED=Not Accepted · DUPLICATE=Duplicate

## Allowed transitions (single source of truth: `src/server/workflow.ts`)
| From | To | Who |
|---|---|---|
| NEW | UNDER_REVIEW, REJECTED, DUPLICATE | reviewer, admin |
| UNDER_REVIEW | NEEDS_INFORMATION, ASSIGNED, REJECTED, DUPLICATE | reviewer, admin |
| NEEDS_INFORMATION | INFORMATION_RECEIVED | reporter (auto when they add info) |
| NEEDS_INFORMATION | REJECTED | reviewer, admin |
| INFORMATION_RECEIVED | UNDER_REVIEW, ASSIGNED | reviewer, admin |
| ASSIGNED | IN_PROGRESS | responder (assignee), reviewer, admin |
| IN_PROGRESS | RESOLVED, ASSIGNED | responder (assignee), reviewer, admin |
| RESOLVED | UNDER_REVIEW (explicit reopen) | reviewer, admin |
`transition(incident, to, actor, note?)`: validate -> update status (+`resolvedAt`) -> write IncidentEvent(old/new) -> create Notification for reporter -> all in one `prisma.$transaction`.
Reporter may add info only when status is NEEDS_INFORMATION (or NEW/UNDER_REVIEW for public comments).

## Prisma schema (paste into prisma/schema.prisma)
```prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "sqlite"; url = "file:./dev.db" }

model User {
  id String @id @default(cuid())
  name String
  email String @unique
  passwordHash String
  role String @default("reporter") // reporter|reviewer|responder|admin
  createdAt DateTime @default(now())
  reported Incident[] @relation("Reporter")
  assigned Incident[] @relation("Assignee")
  notifications Notification[]
}
model Incident {
  id String @id @default(cuid())
  referenceCode String @unique // SS-2048 / CS-1032
  domain String // street|cyber
  reporterId String
  reporter User @relation("Reporter", fields:[reporterId], references:[id])
  title String
  description String
  category String
  severity String // low|medium|high
  status String @default("NEW")
  locationText String?
  latitude Float?
  longitude Float?
  sourcePlatform String?
  senderOrSite String?   // cyber: stored/rendered as escaped text only
  observedAt DateTime?
  userActionTaken Boolean @default(false) // cyber optional checkbox
  isDemo Boolean @default(false)
  assignedToId String?
  assignedTo User? @relation("Assignee", fields:[assignedToId], references:[id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  resolvedAt DateTime?
  attachments IncidentAttachment[]
  updates IncidentUpdate[]
  events IncidentEvent[]
  notifications Notification[]
  @@index([domain]) @@index([status]) @@index([severity]) @@index([createdAt]) @@index([reporterId]) @@index([assignedToId])
}
model IncidentAttachment {
  id String @id @default(cuid())
  incidentId String
  incident Incident @relation(fields:[incidentId], references:[id])
  storageKey String
  originalName String
  mimeType String
  sizeBytes Int
  uploadedById String
  createdAt DateTime @default(now())
}
model IncidentUpdate {
  id String @id @default(cuid())
  incidentId String
  incident Incident @relation(fields:[incidentId], references:[id])
  authorId String
  body String
  visibility String // public|internal
  createdAt DateTime @default(now())
}
model IncidentEvent {
  id String @id @default(cuid())
  incidentId String
  incident Incident @relation(fields:[incidentId], references:[id])
  actorId String?
  eventType String // submitted|status_changed|assigned|note_added|info_requested|info_added|severity_changed
  oldValue String? // JSON string
  newValue String? // JSON string
  note String?
  isPublic Boolean @default(true)
  createdAt DateTime @default(now())
}
model Notification {
  id String @id @default(cuid())
  userId String
  user User @relation(fields:[userId], references:[id])
  incidentId String?
  incident Incident? @relation(fields:[incidentId], references:[id])
  title String
  body String
  readAt DateTime?
  createdAt DateTime @default(now())
}
model Counter { domain String @id  value Int }
```
Reference codes: in a transaction increment `Counter` (street seed 2044 -> `SS-2045`..., cyber seed 1028 -> `CS-1029`...).

## API (thin handlers under src/app/api)
Auth: `POST /api/auth/register|login|logout`, `GET /api/auth/me`
Incidents: `POST/GET /api/incidents`, `GET/PATCH /api/incidents/:id`, `POST /api/incidents/:id/updates`, `POST /api/incidents/:id/attachments`
Staff: `GET /api/staff/incidents`, `POST /api/staff/incidents/:id/{assign|status|request-information|internal-notes}`
Other: `GET /api/notifications`, `PATCH /api/notifications/:id/read`, `GET /api/analytics/summary?domain=street|cyber`

## Visibility rules
- Reporter sees only own incidents; public endpoints/map/feed return NO email, reporterId, internal updates, or non-public events.
- Staff-only: internal notes, assignee management, analytics.
