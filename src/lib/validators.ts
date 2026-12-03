import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export const ROLES = ["reporter", "reviewer", "responder", "admin"] as const;
export type Role = (typeof ROLES)[number];

export function hasRole(userRole: string, ...allowed: Role[]): boolean {
  return (allowed as string[]).includes(userRole);
}

export function isStaff(role: string): boolean {
  return hasRole(role, "reviewer", "responder", "admin");
}
