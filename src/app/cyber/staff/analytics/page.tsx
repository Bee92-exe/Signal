import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import AnalyticsViewClient from "@/components/signal/AnalyticsViewClient";

export default async function CyberStaffAnalyticsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber/staff/analytics");
  if (!isStaff(user.role)) redirect("/cyber");

  const analytics = await serverApiFetch<{
    total: number;
    isDemoHeavy: boolean;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byCategory: Record<string, number>;
    bySource: Record<string, number>;
    resolvedCount: number;
    avgResolutionHours: number | null;
  }>("/api/analytics/summary?domain=cyber");

  return (
    <AnalyticsViewClient
      config={cyberConfig}
      analytics={
        analytics ?? {
          total: 0,
          isDemoHeavy: false,
          byStatus: {},
          bySeverity: { low: 0, medium: 0, high: 0 },
          byCategory: {},
          bySource: {},
          resolvedCount: 0,
          avgResolutionHours: null,
        }
      }
    />
  );
}
