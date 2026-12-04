import { notFound, redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import IncidentDetailClient from "@/components/signal/IncidentDetailClient";

export default async function CyberIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber");

  const { id } = await params;
  const [incRes, staffRes] = await Promise.all([
    serverApiFetch<{ incident: React.ComponentProps<typeof IncidentDetailClient>["incident"] }>(
      `/api/incidents/${id}`
    ),
    isStaff(user.role)
      ? serverApiFetch<{ users: { id: string; name: string; role: string }[] }>("/api/staff/users")
      : Promise.resolve(null),
  ]);

  if (!incRes?.incident) {
    notFound();
  }

  return (
    <IncidentDetailClient
      config={cyberConfig}
      incident={{ ...incRes.incident, domain: "cyber" }}
      viewerRole={user.role}
      staffUsers={staffRes?.users ?? []}
    />
  );
}
