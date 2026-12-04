import { db } from "../lib/db.js";
import { AppError } from "../lib/errors.js";
import {
  DOMAIN_META,
  ROLES,
  isStaff,
  type SignalDomain,
} from "../lib/validators.js";

export const STATUSES = [
  "NEW",
  "UNDER_REVIEW",
  "NEEDS_INFORMATION",
  "INFORMATION_RECEIVED",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "DUPLICATE",
] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  NEW: "New",
  UNDER_REVIEW: "Under Review",
  NEEDS_INFORMATION: "Needs Information",
  INFORMATION_RECEIVED: "Information Received",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  REJECTED: "Not Accepted",
  DUPLICATE: "Duplicate",
};

export interface AttachmentMetaInput {
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface CreateIncidentInput {
  domain: SignalDomain;
  reporterId: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  locationText?: string;
  latitude?: number | null;
  longitude?: number | null;
  sourcePlatform?: string;
  senderOrSite?: string;
  observedAt?: Date;
  userActionTaken?: boolean;
  attachment?: AttachmentMetaInput;
}

const ALLOWED_STREET_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_CYBER_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
  "message/rfc822",
]);

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "attachment";
}

export async function createIncident(input: CreateIncidentInput) {
  const cfg = DOMAIN_META[input.domain];

  if (!cfg.categories.includes(input.category)) {
    throw new AppError("INVALID_CATEGORY", "Invalid category.", 400);
  }
  if (!["low", "medium", "high"].includes(input.severity)) {
    throw new AppError("INVALID_SEVERITY", "Severity must be low, medium, or high.", 400);
  }
  if (input.domain === "street" && !input.locationText?.trim()) {
    throw new AppError("MISSING_LOCATION", "Location is required for StreetSignal hazards.", 400);
  }
  if (input.domain === "cyber" && !input.sourcePlatform?.trim()) {
    throw new AppError("MISSING_SOURCE", "Source platform is required for CyberSignal incidents.", 400);
  }

  if (input.attachment) {
    const allowed = input.domain === "street" ? ALLOWED_STREET_MIMES : ALLOWED_CYBER_MIMES;
    if (!allowed.has(input.attachment.mimeType)) {
      throw new AppError("INVALID_ATTACHMENT", "Unsupported attachment file type.", 400);
    }
    if (input.attachment.sizeBytes <= 0 || input.attachment.sizeBytes > 5 * 1024 * 1024) {
      throw new AppError("INVALID_ATTACHMENT_SIZE", "Attachment must be under 5 MB.", 400);
    }
  }

  const counter = await db.counter.upsert({
    where: { domain: input.domain },
    update: { value: { increment: 1 } },
    create: { domain: input.domain, value: 1001 },
  });
  const referenceCode = `${cfg.refPrefix}-${counter.value}`;

  return db.$transaction(async (tx) => {
    const inc = await tx.incident.create({
      data: {
        referenceCode,
        domain: input.domain,
        reporterId: input.reporterId,
        title: input.title.trim(),
        description: input.description.trim(),
        category: input.category,
        severity: input.severity,
        status: "NEW",
        locationText: input.locationText?.trim() || null,
        latitude: input.latitude ?? null,
        longitude: input.longitude ?? null,
        sourcePlatform: input.sourcePlatform?.trim() || null,
        senderOrSite: input.senderOrSite?.trim() || null,
        observedAt: input.observedAt ?? null,
        userActionTaken: input.userActionTaken ?? false,
      },
    });

    await tx.incidentEvent.create({
      data: {
        incidentId: inc.id,
        actorId: input.reporterId,
        eventType: "submitted",
        newValue: JSON.stringify({ status: "NEW", severity: input.severity }),
        isPublic: true,
      },
    });

    if (input.attachment) {
      await tx.incidentAttachment.create({
        data: {
          incidentId: inc.id,
          storageKey: `local-meta/${inc.id}/${sanitizeFilename(input.attachment.originalName)}`,
          originalName: sanitizeFilename(input.attachment.originalName),
          mimeType: input.attachment.mimeType,
          sizeBytes: input.attachment.sizeBytes,
          uploadedById: input.reporterId,
        },
      });
    }

    await tx.notification.create({
      data: {
        userId: input.reporterId,
        incidentId: inc.id,
        title: `${referenceCode} submitted`,
        body: `Your ${cfg.productName} report "${inc.title}" has been logged for review.`,
      },
    });

    return inc;
  });
}

export interface ListIncidentsOptions {
  domain: SignalDomain;
  viewerId: string;
  viewerRole: string;
  status?: string;
  severity?: string;
  category?: string;
  search?: string;
  assignedToMe?: boolean;
  page?: number;
  pageSize?: number;
}

export async function listIncidents(opts: ListIncidentsOptions) {
  const page = Math.max(1, opts.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, opts.pageSize ?? 25));
  const skip = (page - 1) * pageSize;

  const staff = isStaff(opts.viewerRole);
  const search = opts.search?.trim();

  const where = {
    domain: opts.domain,
    ...(staff ? {} : { reporterId: opts.viewerId }),
    ...(opts.assignedToMe ? { assignedToId: opts.viewerId } : {}),
    ...(opts.status ? { status: opts.status } : {}),
    ...(opts.severity ? { severity: opts.severity } : {}),
    ...(opts.category ? { category: opts.category } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { referenceCode: { contains: search, mode: "insensitive" as const } },
            { description: { contains: search, mode: "insensitive" as const } },
            { locationText: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [incidents, total] = await Promise.all([
    db.incident.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
      include: {
        reporter: { select: { name: true } },
        assignedTo: { select: { id: true, name: true } },
        _count: { select: { updates: true, attachments: true } },
      },
    }),
    db.incident.count({ where }),
  ]);

  return { incidents, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function listPublicDomainIncidents(domain: SignalDomain, limit = 50) {
  return db.incident.findMany({
    where: { domain },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      referenceCode: true,
      domain: true,
      title: true,
      description: true,
      category: true,
      severity: true,
      status: true,
      locationText: true,
      latitude: true,
      longitude: true,
      sourcePlatform: true,
      senderOrSite: true,
      isDemo: true,
      createdAt: true,
      updatedAt: true,
      resolvedAt: true,
      assignedTo: { select: { id: true, name: true } },
    },
  });
}

export async function getIncident(id: string, viewerId: string, viewerRole: string) {
  const inc = await db.incident.findUnique({
    where: { id },
    include: {
      reporter: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true } },
      events: { orderBy: { createdAt: "asc" } },
      updates: { orderBy: { createdAt: "asc" } },
      attachments: true,
    },
  });
  if (!inc) throw new AppError("NOT_FOUND", "Incident not found.", 404);

  const staff = isStaff(viewerRole);
  if (!staff && inc.reporterId !== viewerId) {
    throw new AppError("FORBIDDEN", "You do not have access to this incident.", 403);
  }

  const actorIds = Array.from(
    new Set([
      ...inc.events.map((e) => e.actorId).filter((x): x is string => Boolean(x)),
      ...inc.updates.map((u) => u.authorId),
    ])
  );
  const actors = actorIds.length
    ? await db.user.findMany({
        where: { id: { in: actorIds } },
        select: { id: true, name: true, role: true },
      })
    : [];
  const actorMap = Object.fromEntries(actors.map((a) => [a.id, a]));

  const filteredUpdates = staff ? inc.updates : inc.updates.filter((u) => u.visibility === "public");
  const filteredEvents = staff ? inc.events : inc.events.filter((e) => e.isPublic);

  return {
    ...inc,
    updates: filteredUpdates.map((u) => ({ ...u, author: actorMap[u.authorId] ?? null })),
    events: filteredEvents.map((e) => ({
      ...e,
      actor: e.actorId ? actorMap[e.actorId] ?? null : null,
    })),
  };
}

export async function transitionIncidentStatus(params: {
  id: string;
  actorId: string;
  actorRole: string;
  nextStatus: string;
  severity?: string;
  note?: string;
  isPublic?: boolean;
}) {
  if (!isStaff(params.actorRole)) {
    throw new AppError("FORBIDDEN", "Only staff can update incident status.", 403);
  }
  if (!STATUSES.includes(params.nextStatus as Status)) {
    throw new AppError("INVALID_STATUS", "Invalid status transition target.", 400);
  }
  if (params.severity && !["low", "medium", "high"].includes(params.severity)) {
    throw new AppError("INVALID_SEVERITY", "Invalid severity.", 400);
  }

  const existing = await db.incident.findUnique({ where: { id: params.id } });
  if (!existing) throw new AppError("NOT_FOUND", "Incident not found.", 404);

  const isPublic = params.isPublic ?? true;
  const resolvedAt =
    params.nextStatus === "RESOLVED"
      ? new Date()
      : params.nextStatus !== "RESOLVED" && existing.resolvedAt
      ? null
      : existing.resolvedAt;

  return db.$transaction(async (tx) => {
    const inc = await tx.incident.update({
      where: { id: existing.id },
      data: {
        status: params.nextStatus,
        ...(params.severity ? { severity: params.severity } : {}),
        resolvedAt,
      },
    });

    if (existing.status !== params.nextStatus) {
      await tx.incidentEvent.create({
        data: {
          incidentId: inc.id,
          actorId: params.actorId,
          eventType: params.nextStatus === "NEEDS_INFORMATION" ? "info_requested" : "status_changed",
          oldValue: JSON.stringify({ status: existing.status }),
          newValue: JSON.stringify({ status: params.nextStatus }),
          note: params.note?.trim() || null,
          isPublic,
        },
      });
    }

    if (params.severity && existing.severity !== params.severity) {
      await tx.incidentEvent.create({
        data: {
          incidentId: inc.id,
          actorId: params.actorId,
          eventType: "severity_changed",
          oldValue: JSON.stringify({ severity: existing.severity }),
          newValue: JSON.stringify({ severity: params.severity }),
          isPublic: true,
        },
      });
    }

    if (params.note?.trim()) {
      await tx.incidentUpdate.create({
        data: {
          incidentId: inc.id,
          authorId: params.actorId,
          body: params.note.trim(),
          visibility: isPublic ? "public" : "internal",
        },
      });
    }

    if (isPublic && existing.status !== params.nextStatus) {
      const label = STATUS_LABELS[params.nextStatus as Status];
      await tx.notification.create({
        data: {
          userId: existing.reporterId,
          incidentId: inc.id,
          title: `${existing.referenceCode} is now ${label}`,
          body:
            params.note?.trim() ||
            `Status updated from ${STATUS_LABELS[existing.status as Status]} to ${label}.`,
        },
      });
    }

    return inc;
  });
}

export async function assignIncident(params: {
  id: string;
  actorId: string;
  actorRole: string;
  assigneeId: string | null;
}) {
  if (!isStaff(params.actorRole)) {
    throw new AppError("FORBIDDEN", "Only staff can assign incidents.", 403);
  }

  const existing = await db.incident.findUnique({ where: { id: params.id } });
  if (!existing) throw new AppError("NOT_FOUND", "Incident not found.", 404);

  let assigneeName: string | null = null;
  if (params.assigneeId) {
    const assignee = await db.user.findUnique({ where: { id: params.assigneeId } });
    if (!assignee || !isStaff(assignee.role)) {
      throw new AppError("INVALID_ASSIGNEE", "Assignee must be a staff member.", 400);
    }
    assigneeName = assignee.name;
  }

  const nextStatus =
    params.assigneeId && (existing.status === "NEW" || existing.status === "UNDER_REVIEW")
      ? "ASSIGNED"
      : existing.status;

  return db.$transaction(async (tx) => {
    const inc = await tx.incident.update({
      where: { id: existing.id },
      data: {
        assignedToId: params.assigneeId,
        status: nextStatus,
      },
    });

    await tx.incidentEvent.create({
      data: {
        incidentId: inc.id,
        actorId: params.actorId,
        eventType: "assigned",
        oldValue: JSON.stringify({ assignedToId: existing.assignedToId }),
        newValue: JSON.stringify({ assignedToId: params.assigneeId, assigneeName }),
        isPublic: true,
      },
    });

    if (nextStatus !== existing.status) {
      await tx.incidentEvent.create({
        data: {
          incidentId: inc.id,
          actorId: params.actorId,
          eventType: "status_changed",
          oldValue: JSON.stringify({ status: existing.status }),
          newValue: JSON.stringify({ status: nextStatus }),
          isPublic: true,
        },
      });
    }

    if (params.assigneeId) {
      await tx.notification.create({
        data: {
          userId: params.assigneeId,
          incidentId: inc.id,
          title: `Assigned ${existing.referenceCode}`,
          body: `You were assigned to "${existing.title}".`,
        },
      });
    }

    return inc;
  });
}

export async function addIncidentUpdate(params: {
  id: string;
  actorId: string;
  actorRole: string;
  body: string;
  visibility: "public" | "internal";
}) {
  const trimmed = params.body.trim();
  if (!trimmed) {
    throw new AppError("EMPTY_NOTE", "Update message cannot be empty.", 400);
  }

  const existing = await db.incident.findUnique({ where: { id: params.id } });
  if (!existing) throw new AppError("NOT_FOUND", "Incident not found.", 404);

  const staff = isStaff(params.actorRole);
  if (!staff && existing.reporterId !== params.actorId) {
    throw new AppError("FORBIDDEN", "You do not have permission to update this incident.", 403);
  }

  const visibility: "public" | "internal" = staff ? params.visibility : "public";
  const shouldMarkInfoReceived = !staff && existing.status === "NEEDS_INFORMATION";

  return db.$transaction(async (tx) => {
    const u = await tx.incidentUpdate.create({
      data: {
        incidentId: existing.id,
        authorId: params.actorId,
        body: trimmed,
        visibility,
      },
    });

    await tx.incidentEvent.create({
      data: {
        incidentId: existing.id,
        actorId: params.actorId,
        eventType: staff ? "note_added" : "info_added",
        note: trimmed,
        isPublic: visibility === "public",
      },
    });

    if (shouldMarkInfoReceived) {
      await tx.incident.update({
        where: { id: existing.id },
        data: { status: "INFORMATION_RECEIVED" },
      });
      await tx.incidentEvent.create({
        data: {
          incidentId: existing.id,
          actorId: params.actorId,
          eventType: "status_changed",
          oldValue: JSON.stringify({ status: "NEEDS_INFORMATION" }),
          newValue: JSON.stringify({ status: "INFORMATION_RECEIVED" }),
          isPublic: true,
        },
      });
      if (existing.assignedToId) {
        await tx.notification.create({
          data: {
            userId: existing.assignedToId,
            incidentId: existing.id,
            title: `Info received on ${existing.referenceCode}`,
            body: `Reporter added requested information on "${existing.title}".`,
          },
        });
      }
    } else if (staff && visibility === "public") {
      await tx.notification.create({
        data: {
          userId: existing.reporterId,
          incidentId: existing.id,
          title: `New update on ${existing.referenceCode}`,
          body: trimmed,
        },
      });
    }

    return u;
  });
}

export async function listNotifications(userId: string) {
  const [notifications, unreadCount] = await Promise.all([
    db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        incident: { select: { id: true, referenceCode: true, domain: true, status: true } },
      },
    }),
    db.notification.count({ where: { userId, readAt: null } }),
  ]);
  return { notifications, unreadCount };
}

export async function markNotificationRead(userId: string, notificationId?: string) {
  if (notificationId) {
    const n = await db.notification.findUnique({ where: { id: notificationId } });
    if (!n || n.userId !== userId) {
      throw new AppError("NOT_FOUND", "Notification not found.", 404);
    }
    return db.notification.update({
      where: { id: notificationId },
      data: { readAt: new Date() },
    });
  }
  await db.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() },
  });
  return { ok: true };
}

export async function getAnalyticsSummary(domain: SignalDomain) {
  const incidents = await db.incident.findMany({
    where: { domain },
    select: {
      id: true,
      category: true,
      severity: true,
      status: true,
      sourcePlatform: true,
      createdAt: true,
      resolvedAt: true,
      isDemo: true,
    },
  });

  const byStatus: Record<string, number> = {};
  const bySeverity: Record<string, number> = { low: 0, medium: 0, high: 0 };
  const byCategory: Record<string, number> = {};
  const bySource: Record<string, number> = {};

  let resolvedHoursSum = 0;
  let resolvedCount = 0;

  for (const inc of incidents) {
    byStatus[inc.status] = (byStatus[inc.status] ?? 0) + 1;
    bySeverity[inc.severity] = (bySeverity[inc.severity] ?? 0) + 1;
    byCategory[inc.category] = (byCategory[inc.category] ?? 0) + 1;
    if (inc.sourcePlatform) {
      bySource[inc.sourcePlatform] = (bySource[inc.sourcePlatform] ?? 0) + 1;
    }
    if (inc.resolvedAt) {
      const hrs = Math.max(0.5, (inc.resolvedAt.getTime() - inc.createdAt.getTime()) / 3_600_000);
      resolvedHoursSum += hrs;
      resolvedCount += 1;
    }
  }

  return {
    total: incidents.length,
    isDemoHeavy: false,
    byStatus,
    bySeverity,
    byCategory,
    bySource,
    resolvedCount,
    avgResolutionHours: resolvedCount >= 2 ? Number((resolvedHoursSum / resolvedCount).toFixed(1)) : null,
  };
}

export async function listStaffUsers() {
  return db.user.findMany({
    where: { role: { in: ["reviewer", "responder", "admin"] } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, role: true },
  });
}

export async function listAllUsersForAdmin(actorRole: string) {
  if (actorRole !== "admin") {
    throw new AppError("FORBIDDEN", "Admin role required.", 403);
  }
  return db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
}

export async function updateUserRole(actorId: string, actorRole: string, targetUserId: string, role: string) {
  if (actorRole !== "admin") {
    throw new AppError("FORBIDDEN", "Admin role required.", 403);
  }
  if (!(ROLES as readonly string[]).includes(role)) {
    throw new AppError("INVALID_ROLE", "Invalid role.", 400);
  }
  if (actorId === targetUserId && role !== "admin") {
    throw new AppError("SELF_DEMOTE", "You cannot remove your own admin role.", 400);
  }
  return db.user.update({
    where: { id: targetUserId },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });
}
