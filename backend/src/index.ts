import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import { db } from "./lib/db.js";
import { signToken } from "./lib/jwt.js";
import { AppError, toApiError } from "./lib/errors.js";
import { loginSchema, registerSchema, type SignalDomain } from "./lib/validators.js";
import { requireAuth, requireStaff, type AuthedRequest } from "./middleware/auth.js";
import {
  addIncidentUpdate,
  assignIncident,
  createIncident,
  getAnalyticsSummary,
  getIncident,
  listAllUsersForAdmin,
  listIncidents,
  listNotifications,
  listPublicDomainIncidents,
  listStaffUsers,
  markNotificationRead,
  transitionIncidentStatus,
  updateUserRole,
} from "./services/incidents.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

const allowedOrigins = (process.env.FRONTEND_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        cb(null, true);
        return;
      }
      cb(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "1mb" }));

function parseDomain(val: unknown): SignalDomain {
  if (val === "street" || val === "cyber") return val;
  throw new AppError("INVALID_DOMAIN", "Domain must be street or cyber.", 400);
}

function sendErr(res: express.Response, err: unknown) {
  const { body, status } = toApiError(err);
  res.status(status).json(body);
}

app.get("/health", async (_req, res) => {
  try {
    await db.$queryRaw`SELECT 1`;
    res.json({ ok: true, service: "signal-backend" });
  } catch (err) {
    sendErr(res, err);
  }
});

// ── Auth ──────────────────────────────────────────────────────
app.post("/api/auth/register", async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0].message, 400);
    }
    const email = parsed.data.email.trim().toLowerCase();
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError("EMAIL_TAKEN", "An account with this email already exists.", 409);
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await db.user.create({
      data: {
        name: parsed.data.name.trim(),
        email,
        passwordHash,
        role: "reporter",
      },
      select: { id: true, name: true, email: true, role: true },
    });
    const token = await signToken({ userId: user.id, role: user.role });
    res.status(201).json({ token, user });
  } catch (err) {
    sendErr(res, err);
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError("VALIDATION_ERROR", parsed.error.issues[0].message, 400);
    }
    const email = parsed.data.email.trim().toLowerCase();
    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }
    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }
    const token = await signToken({ userId: user.id, role: user.role });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    sendErr(res, err);
  }
});

app.post("/api/auth/logout", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/auth/me", requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

// ── Incidents ─────────────────────────────────────────────────
app.get("/api/incidents", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const domain = parseDomain(req.query.domain);
    const scope = req.query.scope;

    if (scope === "public") {
      const incidents = await listPublicDomainIncidents(domain);
      res.json({ incidents });
      return;
    }

    const result = await listIncidents({
      domain,
      viewerId: req.user!.id,
      viewerRole: req.user!.role,
      status: typeof req.query.status === "string" ? req.query.status : undefined,
      severity: typeof req.query.severity === "string" ? req.query.severity : undefined,
      category: typeof req.query.category === "string" ? req.query.category : undefined,
      search: typeof req.query.search === "string" ? req.query.search : undefined,
      assignedToMe: req.query.assignedToMe === "true",
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    });
    res.json(result);
  } catch (err) {
    sendErr(res, err);
  }
});

app.post("/api/incidents", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const data = req.body ?? {};
    const domain = parseDomain(data.domain);
    if (!String(data.title ?? "").trim() || !String(data.description ?? "").trim()) {
      throw new AppError("VALIDATION_ERROR", "Title and description are required.", 400);
    }
    const incident = await createIncident({
      domain,
      reporterId: req.user!.id,
      title: String(data.title),
      description: String(data.description),
      category: String(data.category ?? ""),
      severity: String(data.severity ?? "medium"),
      locationText: data.locationText ? String(data.locationText) : undefined,
      latitude: typeof data.latitude === "number" ? data.latitude : undefined,
      longitude: typeof data.longitude === "number" ? data.longitude : undefined,
      sourcePlatform: data.sourcePlatform ? String(data.sourcePlatform) : undefined,
      senderOrSite: data.senderOrSite ? String(data.senderOrSite) : undefined,
      observedAt: data.observedAt ? new Date(data.observedAt) : undefined,
      userActionTaken: Boolean(data.userActionTaken),
      attachment: data.attachment
        ? {
            originalName: String(data.attachment.originalName ?? "file"),
            mimeType: String(data.attachment.mimeType ?? ""),
            sizeBytes: Number(data.attachment.sizeBytes ?? 0),
          }
        : undefined,
    });
    res.status(201).json({ incident });
  } catch (err) {
    sendErr(res, err);
  }
});

app.get("/api/incidents/:id", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const incident = await getIncident(
      String(req.params.id),
      req.user!.id,
      req.user!.role
    );
    res.json({ incident });
  } catch (err) {
    sendErr(res, err);
  }
});

app.post("/api/incidents/:id/updates", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const visibility = req.body?.visibility === "internal" ? "internal" : "public";
    const update = await addIncidentUpdate({
      id: String(req.params.id),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      body: String(req.body?.body ?? ""),
      visibility,
    });
    res.status(201).json({ update });
  } catch (err) {
    sendErr(res, err);
  }
});

// ── Staff ─────────────────────────────────────────────────────
app.post("/api/staff/incidents/:id/status", requireAuth, requireStaff, async (req: AuthedRequest, res) => {
  try {
    const incident = await transitionIncidentStatus({
      id: String(req.params.id),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      nextStatus: String(req.body?.status ?? ""),
      severity: req.body?.severity ? String(req.body.severity) : undefined,
      note: req.body?.note ? String(req.body.note) : undefined,
      isPublic: req.body?.isPublic !== false,
    });
    res.json({ incident });
  } catch (err) {
    sendErr(res, err);
  }
});

app.post("/api/staff/incidents/:id/assign", requireAuth, requireStaff, async (req: AuthedRequest, res) => {
  try {
    const incident = await assignIncident({
      id: String(req.params.id),
      actorId: req.user!.id,
      actorRole: req.user!.role,
      assigneeId: req.body?.assigneeId ? String(req.body.assigneeId) : null,
    });
    res.json({ incident });
  } catch (err) {
    sendErr(res, err);
  }
});

app.get("/api/staff/users", requireAuth, requireStaff, async (req: AuthedRequest, res) => {
  try {
    if (req.query.all === "true") {
      const users = await listAllUsersForAdmin(req.user!.role);
      res.json({ users });
      return;
    }
    const users = await listStaffUsers();
    res.json({ users });
  } catch (err) {
    sendErr(res, err);
  }
});

app.patch("/api/staff/users", requireAuth, requireStaff, async (req: AuthedRequest, res) => {
  try {
    const user = await updateUserRole(
      req.user!.id,
      req.user!.role,
      String(req.body?.userId ?? ""),
      String(req.body?.role ?? "")
    );
    res.json({ user });
  } catch (err) {
    sendErr(res, err);
  }
});

// ── Notifications & Analytics ─────────────────────────────────
app.get("/api/notifications", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const data = await listNotifications(req.user!.id);
    res.json(data);
  } catch (err) {
    sendErr(res, err);
  }
});

app.patch("/api/notifications", requireAuth, async (req: AuthedRequest, res) => {
  try {
    const result = await markNotificationRead(
      req.user!.id,
      req.body?.id ? String(req.body.id) : undefined
    );
    res.json(result);
  } catch (err) {
    sendErr(res, err);
  }
});

app.get("/api/analytics/summary", requireAuth, async (req, res) => {
  try {
    const domain = parseDomain(req.query.domain);
    const summary = await getAnalyticsSummary(domain);
    res.json(summary);
  } catch (err) {
    sendErr(res, err);
  }
});

async function ensureBootstrap() {
  await db.counter.upsert({
    where: { domain: "street" },
    update: {},
    create: { domain: "street", value: 1000 },
  });
  await db.counter.upsert({
    where: { domain: "cyber" },
    update: {},
    create: { domain: "cyber", value: 1000 },
  });

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await db.user.upsert({
      where: { email: adminEmail },
      update: { passwordHash: hash, role: "admin" },
      create: {
        name: (process.env.ADMIN_NAME ?? "Sabbir Emon").trim(),
        email: adminEmail,
        passwordHash: hash,
        role: "admin",
      },
    });
  }
}

app.listen(PORT, () => {
  console.log(`Signal backend listening on port ${PORT}`);
  ensureBootstrap().catch((err) => {
    console.error("Bootstrap warning:", err);
  });
});
