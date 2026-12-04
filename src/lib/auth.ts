import { cookies } from "next/headers";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const BACKEND_URL = (
  process.env.BACKEND_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:4000"
).replace(/\/+$/, "");

export function isStaff(role: string): boolean {
  return ["reviewer", "responder", "admin"].includes(role);
}

export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("signal_token")?.value;
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

export async function serverApiFetch<T>(path: string): Promise<T | null> {
  const token = await getAuthToken();
  if (!token) return null;

  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const data = await serverApiFetch<{ user: SessionUser }>("/api/auth/me");
  return data?.user ?? null;
}
