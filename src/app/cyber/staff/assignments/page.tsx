import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import IncidentListClient, { type IncidentListItem } from "@/components/signal/IncidentListClient";

export default async function CyberStaffAssignmentsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber/staff/assignments");
  if (!isStaff(user.role)) redirect("/cyber");

  const res = await serverApiFetch<{ incidents: IncidentListItem[] }>(
    "/api/incidents?domain=cyber&assignedToMe=true&pageSize=50"
  );

  return (
    <IncidentListClient
      config={cyberConfig}
      incidents={res?.incidents ?? []}
      heading="My CyberSignal Assignments"
      subtitle={`Security reports assigned to ${user.name}.`}
      emptyTitle="No cyber incidents assigned to you"
      emptyDescription="Assign reports from the Triage Queue to populate your active queue."
    />
  );
}
