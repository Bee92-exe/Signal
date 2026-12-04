import { redirect } from "next/navigation";
import { getSessionUser, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import IncidentListClient, { type IncidentListItem } from "@/components/signal/IncidentListClient";

export default async function StreetMyReportsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street/my-reports");

  const res = await serverApiFetch<{ incidents: IncidentListItem[] }>(
    "/api/incidents?domain=street&pageSize=50"
  );

  return (
    <IncidentListClient
      config={streetConfig}
      incidents={res?.incidents ?? []}
      heading={user.role === "reporter" ? "My Hazard Reports" : "All StreetSignal Reports"}
      subtitle="Filter by status, severity, or location keyword and track live progress."
      emptyTitle="No hazard reports found"
      emptyDescription="You have not submitted any matching StreetSignal hazard reports yet."
    />
  );
}
