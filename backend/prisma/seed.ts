import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to run seed.");
}

const adminEmail = (process.env.ADMIN_EMAIL ?? "sabbiremon10@gmail.com").trim().toLowerCase();
const adminName = (process.env.ADMIN_NAME ?? "Admin").trim();
const adminPassword = process.env.ADMIN_PASSWORD;

if (!adminPassword) {
  throw new Error("ADMIN_PASSWORD env var is required to bootstrap the admin account.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = await bcrypt.hash(adminPassword!, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: hash, role: "admin", name: adminName },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: hash,
      role: "admin",
    },
  });

  await prisma.counter.upsert({
    where: { domain: "street" },
    update: {},
    create: { domain: "street", value: 1000 },
  });

  await prisma.counter.upsert({
    where: { domain: "cyber" },
    update: {},
    create: { domain: "cyber", value: 1000 },
  });

  console.log(`Seed complete: admin account (${adminEmail}) and counters initialized.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
