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

export const ROLES = ["reporter", "reviewer", "responder", "admin"] as const;
export type Role = (typeof ROLES)[number];

export function hasRole(userRole: string, ...allowed: Role[]): boolean {
  return (allowed as string[]).includes(userRole);
}

export function isStaff(role: string): boolean {
  return hasRole(role, "reviewer", "responder", "admin");
}

export type SignalDomain = "street" | "cyber";

export const DOMAIN_META: Record<
  SignalDomain,
  { refPrefix: "SS" | "CS"; productName: string; categories: string[] }
> = {
  street: {
    refPrefix: "SS",
    productName: "StreetSignal",
    categories: [
      "road_damage",
      "flooding",
      "streetlight",
      "obstruction",
      "unsafe_infrastructure",
      "other",
    ],
  },
  cyber: {
    refPrefix: "CS",
    productName: "CyberSignal",
    categories: [
      "phishing",
      "suspicious_url",
      "impersonation",
      "attachment",
      "account_security",
      "other",
    ],
  },
};
