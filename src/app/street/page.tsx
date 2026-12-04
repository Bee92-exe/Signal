import { getSessionUser, serverApiFetch } from "@/lib/auth";
import StreetOverviewClient from "@/components/signal/StreetOverviewClient";
import type { MapIncidentPoint } from "@/components/ui/TacticalMap";

export default async function StreetOverviewPage() {
  const user = await getSessionUser();
  const [incRes, analytics] = await Promise.all([
    serverApiFetch<{ incidents: MapIncidentPoint[] }>("/api/incidents?domain=street&scope=public"),
    serverApiFetch<{
      total: number;
      byStatus: Record<string, number>;
      bySeverity: Record<string, number>;
      byCategory: Record<string, number>;
      resolvedCount: number;
    }>("/api/analytics/summary?domain=street"),
  ]);

  return (
    <StreetOverviewClient
      userName={user?.name ?? "User"}
      role={user?.role ?? "reporter"}
      incidents={incRes?.incidents ?? []}
      analytics={
        analytics ?? {
          total: 0,
          byStatus: {},
          bySeverity: { low: 0, medium: 0, high: 0 },
          byCategory: {},
          resolvedCount: 0,
        }
      }
    />
  );
}
