import { serverApiFetch } from "@/lib/auth";
import ThreatFeedClient from "@/components/signal/ThreatFeedClient";
import type { MapIncidentPoint } from "@/components/ui/TacticalMap";

export default async function CyberThreatFeedPage() {
  const res = await serverApiFetch<{ incidents: MapIncidentPoint[] }>(
    "/api/incidents?domain=cyber&scope=public"
  );
  return <ThreatFeedClient incidents={res?.incidents ?? []} />;
}
