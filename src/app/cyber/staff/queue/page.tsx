import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import StaffTriageWorkspace, { type TriageQueueItem } from "@/components/signal/StaffTriageWorkspace";

export default async function CyberStaffQueuePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber/staff/queue");
  if (!isStaff(user.role)) redirect("/cyber");

  const [incRes, staffRes] = await Promise.all([
    serverApiFetch<{ incidents: TriageQueueItem[] }>("/api/incidents?domain=cyber&pageSize=50"),
    serverApiFetch<{ users: { id: string; name: string; role: string }[] }>("/api/staff/users"),
  ]);

  return (
    <StaffTriageWorkspace
      config={cyberConfig}
      incidents={incRes?.incidents ?? []}
      staffUsers={staffRes?.users ?? []}
    />
  );
}
