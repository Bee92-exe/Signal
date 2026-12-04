import { redirect } from "next/navigation";
import { getSessionUser, serverApiFetch } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import AppShell from "@/components/shell/AppShell";

export default async function StreetLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street");

  const notifData = await serverApiFetch<{ unreadCount: number }>("/api/notifications");

  return (
    <AppShell
      domain={streetConfig}
      role={user.role}
      userName={user.name}
      unreadCount={notifData?.unreadCount ?? 0}
    >
      {children}
    </AppShell>
  );
}
