import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

// DATABASE_URL is set in .env, e.g. "file:./dev.db"
// PrismaLibSql (libsql) needs a URL — convert relative "file:./..." to an absolute one
// using import.meta.url is not needed: libsql resolves relative file: URLs from CWD
function createPrisma() {
  const rawUrl = process.env.DATABASE_URL ?? "file:./dev.db";
  // libsql expects "file:/absolute/path" or "file:relative/path" (no leading ./)
  // Strip the "./" prefix if present so libsql handles it correctly
  const url = rawUrl.replace(/^file:\.\//, "file:");
  const adapter = new PrismaLibSql({ url });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const db = globalForPrisma.prisma ?? createPrisma();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
