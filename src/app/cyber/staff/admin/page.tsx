import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import AdminViewClient from "@/components/signal/AdminViewClient";

export default async function CyberStaffAdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber/staff/admin");
  if (!isStaff(user.role)) redirect("/cyber");

  const usersRes =
    user.role === "admin"
      ? await serverApiFetch<{
          users: { id: string; name: string; email: string; role: string; createdAt: string }[];
        }>("/api/staff/users?all=true")
      : null;

  return (
    <AdminViewClient
      config={cyberConfig}
      viewerRole={user.role}
      viewerId={user.id}
      users={usersRes?.users ?? []}
    />
  );
}
