import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";
import path from "path";
import { config } from "dotenv";

// Load .env from project root
config({ path: path.resolve(__dirname, "../.env") });

const dbPath = path.resolve(__dirname, "../dev.db").replace(/\\/g, "/");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

const DEMO_PASSWORD = "demo1234";

async function main() {
  console.log("🌱 Seeding database…");

  const hash = await bcrypt.hash(DEMO_PASSWORD, 12);

  // ── Users ────────────────────────────────────────────────────
  const reporter = await prisma.user.upsert({
    where: { email: "reporter@example.test" },
    update: {},
    create: { name: "Alex Reporter", email: "reporter@example.test", passwordHash: hash, role: "reporter" },
  });

  const reviewer = await prisma.user.upsert({
    where: { email: "reviewer@example.test" },
    update: {},
    create: { name: "Sam Reviewer", email: "reviewer@example.test", passwordHash: hash, role: "reviewer" },
  });

  const responder = await prisma.user.upsert({
    where: { email: "responder@example.test" },
    update: {},
    create: { name: "Jordan Responder", email: "responder@example.test", passwordHash: hash, role: "responder" },
  });

  await prisma.user.upsert({
    where: { email: "admin@example.test" },
    update: {},
    create: { name: "Admin User", email: "admin@example.test", passwordHash: hash, role: "admin" },
  });

  // ── Counters ─────────────────────────────────────────────────
  await prisma.counter.upsert({
    where: { domain: "street" },
    update: {},
    create: { domain: "street", value: 2048 },
  });
  await prisma.counter.upsert({
    where: { domain: "cyber" },
    update: {},
    create: { domain: "cyber", value: 1032 },
  });

  // ── StreetSignal demo incidents (SS-2045 … SS-2048) ──────────
  const streetIncidents = [
    {
      referenceCode: "SS-2045",
      title: "Large pothole on Elm Street",
      description: "Deep pothole approximately 30cm wide near the pedestrian crossing on Elm Street. Vehicle damage risk.",
      category: "road_damage",
      severity: "high",
      status: "IN_PROGRESS",
      locationText: "Elm Street, near junction with Oak Avenue",
    },
    {
      referenceCode: "SS-2046",
      title: "Streetlight out on Maple Road",
      description: "Street lamp has been dark for three nights. The area is poorly lit and unsafe for pedestrians after dark.",
      category: "streetlight",
      severity: "medium",
      status: "ASSIGNED",
      locationText: "Maple Road, lamp post #14, outside the post office",
    },
    {
      referenceCode: "SS-2047",
      title: "Flooding on Bridge Lane",
      description: "Standing water approximately 20cm deep following heavy rain. Drain appears blocked.",
      category: "flooding",
      severity: "medium",
      status: "UNDER_REVIEW",
      locationText: "Bridge Lane, between numbers 8 and 12",
    },
    {
      referenceCode: "SS-2048",
      title: "Loose pavement slabs near school",
      description: "Several paving slabs are cracked and raised, creating a trip hazard near the school entrance.",
      category: "unsafe_infrastructure",
      severity: "high",
      status: "NEW",
      locationText: "Park View Road, in front of Riverside Primary School",
    },
  ];

  for (const inc of streetIncidents) {
    const existing = await prisma.incident.findUnique({ where: { referenceCode: inc.referenceCode } });
    if (existing) continue;
    const created = await prisma.incident.create({
      data: {
        ...inc,
        domain: "street",
        reporterId: reporter.id,
        assignedToId: ["ASSIGNED", "IN_PROGRESS"].includes(inc.status) ? responder.id : undefined,
        isDemo: true,
      },
    });
    // Seed a submitted event
    await prisma.incidentEvent.create({
      data: {
        incidentId: created.id,
        actorId: reporter.id,
        eventType: "submitted",
        newValue: JSON.stringify({ status: "NEW" }),
        isPublic: true,
      },
    });
    // Seed a status_changed event for non-NEW incidents
    if (inc.status !== "NEW") {
      await prisma.incidentEvent.create({
        data: {
          incidentId: created.id,
          actorId: reviewer.id,
          eventType: "status_changed",
          oldValue: JSON.stringify({ status: "NEW" }),
          newValue: JSON.stringify({ status: inc.status }),
          isPublic: true,
        },
      });
    }
  }

  // ── CyberSignal demo incidents (CS-1029 … CS-1032) ───────────
  const cyberIncidents = [
    {
      referenceCode: "CS-1029",
      title: "Phishing email impersonating bank",
      description: "Received an email claiming to be from a bank asking to verify account details via a link. The sender address domain did not match.",
      category: "phishing",
      severity: "high",
      status: "UNDER_REVIEW",
      sourcePlatform: "Email",
      senderOrSite: "support@bank-secure-verify.example.test",
    },
    {
      referenceCode: "CS-1030",
      title: "Suspicious SMS with prize link",
      description: "Received an SMS stating I had won a prize and to click a link to claim. No prior entry to any competition.",
      category: "suspicious_url",
      severity: "medium",
      status: "ASSIGNED",
      sourcePlatform: "SMS",
      senderOrSite: "claim-prize.example.test",
    },
    {
      referenceCode: "CS-1031",
      title: "Social media account impersonating colleague",
      description: "A social media profile is using my colleague's name and photo to send friend requests and messages asking for gift card codes.",
      category: "impersonation",
      severity: "medium",
      status: "NEW",
      sourcePlatform: "Social",
    },
    {
      referenceCode: "CS-1032",
      title: "Suspicious attachment in job offer email",
      description: "Received an unsolicited job offer email with a Word document attachment. Did not open the attachment.",
      category: "attachment",
      severity: "low",
      status: "RESOLVED",
      sourcePlatform: "Email",
      senderOrSite: "hr@jobs-recruitment.example.test",
    },
  ];

  for (const inc of cyberIncidents) {
    const existing = await prisma.incident.findUnique({ where: { referenceCode: inc.referenceCode } });
    if (existing) continue;
    const created = await prisma.incident.create({
      data: {
        ...inc,
        domain: "cyber",
        reporterId: reporter.id,
        assignedToId: ["ASSIGNED", "IN_PROGRESS"].includes(inc.status) ? responder.id : undefined,
        resolvedAt: inc.status === "RESOLVED" ? new Date() : undefined,
        isDemo: true,
      },
    });
    await prisma.incidentEvent.create({
      data: {
        incidentId: created.id,
        actorId: reporter.id,
        eventType: "submitted",
        newValue: JSON.stringify({ status: "NEW" }),
        isPublic: true,
      },
    });
    if (inc.status !== "NEW") {
      await prisma.incidentEvent.create({
        data: {
          incidentId: created.id,
          actorId: reviewer.id,
          eventType: "status_changed",
          oldValue: JSON.stringify({ status: "NEW" }),
          newValue: JSON.stringify({ status: inc.status }),
          isPublic: true,
        },
      });
    }
  }

  console.log("✅ Seed complete.");
  console.log("   reporter@example.test  / demo1234  (role: reporter)");
  console.log("   reviewer@example.test  / demo1234  (role: reviewer)");
  console.log("   responder@example.test / demo1234  (role: responder)");
  console.log("   admin@example.test     / demo1234  (role: admin)");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
