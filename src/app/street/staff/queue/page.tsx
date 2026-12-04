import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import StaffTriageWorkspace, { type TriageQueueItem } from "@/components/signal/StaffTriageWorkspace";

export default async function StreetStaffQueuePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street/staff/queue");
  if (!isStaff(user.role)) redirect("/street");

  const [incRes, staffRes] = await Promise.all([
    serverApiFetch<{ incidents: TriageQueueItem[] }>("/api/incidents?domain=street&pageSize=50"),
    serverApiFetch<{ users: { id: string; name: string; role: string }[] }>("/api/staff/users"),
  ]);

  return (
    <StaffTriageWorkspace
      config={streetConfig}
      incidents={incRes?.incidents ?? []}
      staffUsers={staffRes?.users ?? []}
    />
  );
}
