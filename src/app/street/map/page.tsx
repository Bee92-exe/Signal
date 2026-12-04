import Link from "next/link";
import { Plus } from "lucide-react";
import { serverApiFetch } from "@/lib/auth";
import TacticalMap, { type MapIncidentPoint } from "@/components/ui/TacticalMap";
import { GlassPanel } from "@/components/ui/GlassPrimitives";

export default async function StreetMapPage() {
  const res = await serverApiFetch<{ incidents: MapIncidentPoint[] }>(
    "/api/incidents?domain=street&scope=public"
  );

  return (
    <div className="space-y-5">
      <GlassPanel className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">StreetSignal Incident Map</h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Interactive tactical map showing public-safe hazard pins, risk heatmap, and safety zones.
          </p>
        </div>
        <Link href="/street/report" className="btn-glossy-civic px-4 py-2 rounded-[10px] text-xs inline-flex items-center gap-1.5">
          <Plus className="w-4 h-4" />
          Report Hazard
        </Link>
      </GlassPanel>

      <TacticalMap incidents={res?.incidents ?? []} domain="street" heightClass="h-[580px]" />
    </div>
  );
}
