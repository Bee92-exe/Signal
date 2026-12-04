import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import AnalyticsViewClient from "@/components/signal/AnalyticsViewClient";

export default async function StreetStaffAnalyticsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street/staff/analytics");
  if (!isStaff(user.role)) redirect("/street");

  const analytics = await serverApiFetch<{
    total: number;
    isDemoHeavy: boolean;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byCategory: Record<string, number>;
    bySource: Record<string, number>;
    resolvedCount: number;
    avgResolutionHours: number | null;
  }>("/api/analytics/summary?domain=street");

  return (
    <AnalyticsViewClient
      config={streetConfig}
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
