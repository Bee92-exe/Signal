"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bell, MapPin } from "lucide-react";
import {
  CategoryBarChart,
  GlassPanel,
  KpiRingCard,
  SeverityBadge,
  StatusBadge,
} from "@/components/ui/GlassPrimitives";
import TacticalMap, { type MapIncidentPoint } from "@/components/ui/TacticalMap";
import { streetConfig } from "@/domains/street";

interface Props {
  userName: string;
  role: string;
  incidents: MapIncidentPoint[];
  analytics: {
    total: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byCategory: Record<string, number>;
    resolvedCount: number;
  };
}

const SHORT_CAT: Record<string, string> = {
  road_damage: "Road",
  flooding: "Flood",
  streetlight: "Light",
  obstruction: "Blocked",
  unsafe_infrastructure: "Infra",
  other: "Other",
};

export default function StreetOverviewClient({
  userName,
  role,
  incidents,
  analytics,
}: Props) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const filteredIncidents = useMemo(() => {
    if (statusFilter === "ALL") return incidents;
    return incidents.filter((i) => i.status === statusFilter);
  }, [incidents, statusFilter]);

  const total = Math.max(1, analytics.total);
  const reviewCount =
    (analytics.byStatus.NEW ?? 0) +
    (analytics.byStatus.UNDER_REVIEW ?? 0) +
    (analytics.byStatus.NEEDS_INFORMATION ?? 0);
  const progressCount =
    (analytics.byStatus.ASSIGNED ?? 0) + (analytics.byStatus.IN_PROGRESS ?? 0);

  const highCount = analytics.bySeverity.high ?? 0;
  const medCount = analytics.bySeverity.medium ?? 0;
  const lowCount = analytics.bySeverity.low ?? 0;

  const categoryBars = streetConfig.categories.map((c) => ({
    label: SHORT_CAT[c.value] ?? c.label.split(" ")[0],
    count: analytics.byCategory[c.value] ?? 0,
  }));

  const isStaff = ["reviewer", "responder", "admin"].includes(role);

  return (
    <div className="space-y-6">
      {/* Clean Command Header — zero button duplication */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            StreetSignal
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            {userName.split(" ")[0]} · {analytics.total} district hazards ·{" "}
            <span className={highCount > 0 ? "text-[#FB7185] font-semibold" : "text-[#00D4B4] font-semibold"}>
              {highCount} high priority
            </span>
          </p>
        </div>

        <Link
          href="/street/map"
          className="px-3.5 py-2 rounded-[10px] glass-subcard text-xs font-semibold text-white hover:border-white/25 transition-colors inline-flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5 text-[#00D4B4]" />
          Expand Map
        </Link>
      </div>

      {/* Top 4 KPI Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiRingCard
          label="All Hazards"
          value={analytics.total}
          percent={100}
          accentHex="#00D4B4"
          active={statusFilter === "ALL"}
          onClick={() => setStatusFilter("ALL")}
        />
        <KpiRingCard
          label="In Review"
          value={reviewCount}
          percent={(reviewCount / total) * 100}
          accentHex="#F59E0B"
          active={statusFilter === "UNDER_REVIEW"}
          onClick={() =>
            setStatusFilter((prev) => (prev === "UNDER_REVIEW" ? "ALL" : "UNDER_REVIEW"))
          }
        />
        <KpiRingCard
          label="Dispatched"
          value={progressCount}
          percent={(progressCount / total) * 100}
          accentHex="#38BDF8"
          active={statusFilter === "IN_PROGRESS"}
          onClick={() =>
            setStatusFilter((prev) => (prev === "IN_PROGRESS" ? "ALL" : "IN_PROGRESS"))
          }
        />
        <KpiRingCard
          label="Resolved"
          value={analytics.resolvedCount}
          percent={(analytics.resolvedCount / total) * 100}
          accentHex="#10B981"
          active={statusFilter === "RESOLVED"}
          onClick={() =>
            setStatusFilter((prev) => (prev === "RESOLVED" ? "ALL" : "RESOLVED"))
          }
        />
      </div>

      {/* Main Bento Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 space-y-6">
          <TacticalMap
            incidents={filteredIncidents}
            domain="street"
            heightClass="h-[390px] sm:h-[430px]"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <CategoryBarChart
                title="Hazard Categories"
                items={categoryBars}
                accentHex="#00D4B4"
                secondaryHex="#00A896"
              />
            </div>

            <GlassPanel className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
                  Risk Breakdown
                </h3>
                {isStaff && (
                  <Link
                    href="/street/staff/queue"
                    className="text-xs font-semibold text-[#00D4B4] hover:underline inline-flex items-center gap-1"
                  >
                    Queue <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>

              <div className="space-y-4">
                {[
                  { label: "High Risk", count: highCount, color: "#FB7185" },
                  { label: "Medium Risk", count: medCount, color: "#F59E0B" },
                  { label: "Low Risk", count: lowCount, color: "#00D4B4" },
                ].map((row) => {
                  const pct = Math.round((row.count / total) * 100);
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-medium text-white">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: row.color, boxShadow: `0 0 8px ${row.color}` }}
                          />
                          {row.label}
                        </span>
                        <span className="text-[#94A3B8] tabular-nums">{row.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassPanel>
          </div>
        </div>

        {/* Right Recent Hazard Feed */}
        <GlassPanel className="xl:col-span-4 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#00D4B4]" />
                <h2 className="text-sm font-semibold text-white">Recent Reports</h2>
              </div>
              <Link
                href="/street/my-reports"
                className="text-xs font-semibold text-[#00D4B4] hover:underline inline-flex items-center gap-1"
              >
                All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {filteredIncidents.slice(0, 5).map((inc) => {
                const borderAccent =
                  inc.severity === "high"
                    ? "border-l-[#FB7185]"
                    : inc.severity === "medium"
                    ? "border-l-[#F59E0B]"
                    : "border-l-[#00D4B4]";
                return (
                  <Link
                    key={inc.id}
                    href={`/street/incidents/${inc.id}`}
                    className={`block glass-subcard rounded-[14px] p-4 border-l-4 ${borderAccent} hover:border-white/25 transition-all group`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-ref text-[11px] font-semibold text-[#00D4B4]">
                        {inc.referenceCode}
                      </span>
                      <StatusBadge status={inc.status} />
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-white group-hover:text-[#00D4B4] transition-colors line-clamp-1">
                      {inc.title}
                    </h3>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                      <span className="truncate">{inc.locationText ?? "District sector"}</span>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
