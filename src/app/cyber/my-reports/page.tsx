import { redirect } from "next/navigation";
import { getSessionUser, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import IncidentListClient, { type IncidentListItem } from "@/components/signal/IncidentListClient";

export default async function CyberMyReportsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber/my-reports");

  const res = await serverApiFetch<{ incidents: IncidentListItem[] }>(
    "/api/incidents?domain=cyber&pageSize=50"
  );

  return (
    <IncidentListClient
      config={cyberConfig}
      incidents={res?.incidents ?? []}
      heading={user.role === "reporter" ? "My Security Reports" : "All CyberSignal Reports"}
      subtitle="Track phishing, suspicious links, and account security reports through triage."
      emptyTitle="No cyber reports found"
      emptyDescription="You have not logged any matching CyberSignal incidents yet."
    />
  );
}
