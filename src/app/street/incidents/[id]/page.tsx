import { notFound, redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import IncidentDetailClient from "@/components/signal/IncidentDetailClient";

export default async function StreetIncidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street");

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
      config={streetConfig}
      incident={{ ...incRes.incident, domain: "street" }}
      viewerRole={user.role}
      staffUsers={staffRes?.users ?? []}
    />
  );
}
