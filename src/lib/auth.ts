/**
 * Server-only auth helpers. Never import this in middleware or Edge code.
 * Use session.ts (JWT only) in middleware.
 */
import { cookies } from "next/headers";
import { verifySession } from "./session";
import { db } from "./db";

const COOKIE_NAME = "signal_session";

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySession(token);
  if (!session) return null;
  return db.user.findUnique({ where: { id: session.userId } });
}

export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) return null;
  return user;
}
