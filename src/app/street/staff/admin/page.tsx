import { redirect } from "next/navigation";
import { getSessionUser, isStaff, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import AdminViewClient from "@/components/signal/AdminViewClient";

export default async function StreetStaffAdminPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street/staff/admin");
  if (!isStaff(user.role)) redirect("/street");

  const usersRes =
    user.role === "admin"
      ? await serverApiFetch<{
          users: { id: string; name: string; email: string; role: string; createdAt: string }[];
        }>("/api/staff/users?all=true")
      : null;

  return (
    <AdminViewClient
      config={streetConfig}
      viewerRole={user.role}
      viewerId={user.id}
      users={usersRes?.users ?? []}
    />
  );
}
