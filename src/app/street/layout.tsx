import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { streetConfig } from "@/domains/street";
import AppShell from "@/components/shell/AppShell";

export default async function StreetLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/street");

  return (
    <AppShell domain={streetConfig} role={user.role} userName={user.name}>
      {children}
    </AppShell>
  );
}
