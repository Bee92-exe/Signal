import { getSessionUser, serverApiFetch } from "@/lib/auth";
import CyberOverviewClient from "@/components/signal/CyberOverviewClient";
import type { MapIncidentPoint } from "@/components/ui/TacticalMap";

export default async function CyberOverviewPage() {
  const user = await getSessionUser();
  const [incRes, analytics] = await Promise.all([
    serverApiFetch<{ incidents: MapIncidentPoint[] }>("/api/incidents?domain=cyber&scope=public"),
    serverApiFetch<{
      total: number;
      byStatus: Record<string, number>;
      bySeverity: Record<string, number>;
      byCategory: Record<string, number>;
      bySource: Record<string, number>;
      resolvedCount: number;
    }>("/api/analytics/summary?domain=cyber"),
  ]);

  return (
    <CyberOverviewClient
      userName={user?.name ?? "Operator"}
      role={user?.role ?? "reporter"}
      incidents={incRes?.incidents ?? []}
      analytics={
        analytics ?? {
          total: 0,
          byStatus: {},
          bySeverity: { low: 0, medium: 0, high: 0 },
          byCategory: {},
          bySource: {},
          resolvedCount: 0,
        }
      }
    />
  );
}
