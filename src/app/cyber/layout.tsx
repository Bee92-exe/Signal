import { redirect } from "next/navigation";
import { getSessionUser, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import AppShell from "@/components/shell/AppShell";

export default async function CyberLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber");

  const notifData = await serverApiFetch<{ unreadCount: number }>("/api/notifications");

  return (
    <AppShell
      domain={cyberConfig}
      role={user.role}
      userName={user.name}
      unreadCount={notifData?.unreadCount ?? 0}
    >
      {children}
    </AppShell>
  );
}
