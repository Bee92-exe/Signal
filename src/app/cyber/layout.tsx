import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import AppShell from "@/components/shell/AppShell";

export default async function CyberLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber");

  return (
    <AppShell domain={cyberConfig} role={user.role} userName={user.name}>
      {children}
    </AppShell>
  );
}
