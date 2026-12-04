import { redirect } from "next/navigation";
import { getSessionUser, serverApiFetch } from "@/lib/auth";
import { cyberConfig } from "@/domains/cyber";
import NotificationsClient from "@/components/signal/NotificationsClient";

export default async function CyberNotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?redirect=/cyber/notifications");

  const res = await serverApiFetch<{
    notifications: {
      id: string;
      title: string;
      body: string;
      readAt: string | null;
      createdAt: string;
      incident?: { id: string; referenceCode: string; domain: string; status: string } | null;
    }[];
  }>("/api/notifications");

  return <NotificationsClient config={cyberConfig} notifications={res?.notifications ?? []} />;
}
