import { streetConfig } from "@/domains/street";
import { serverApiFetch } from "@/lib/auth";
import ReportFormClient from "@/components/signal/ReportFormClient";
import type { MapIncidentPoint } from "@/components/ui/TacticalMap";

export default async function StreetReportPage() {
  const res = await serverApiFetch<{ incidents: MapIncidentPoint[] }>(
    "/api/incidents?domain=street&scope=public"
  );
  return <ReportFormClient config={streetConfig} existingIncidents={res?.incidents ?? []} />;
}
