import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import IncidentListClient, { type IncidentListItem } from "@/components/signal/IncidentListClient";

export default async function StreetStaffAssignmentsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street/staff/assignments");
  if (!isStaff(user.role)) redirect("/street");

  const res = await serverApiFetch<{ incidents: IncidentListItem[] }>(
    "/api/incidents?domain=street&assignedToMe=true&pageSize=50"
  );

  return (
    <IncidentListClient
      config={streetConfig}
      incidents={res?.incidents ?? []}
      heading="My StreetSignal Assignments"
      subtitle={`Incidents assigned to ${user.name}.`}
      emptyTitle="No incidents assigned to you"
      emptyDescription="Assign reports from the Review Queue to see them in your active workload."
    />
  );
}
