"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, Lock, Radar, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  GlassPanel,
  IntegrityArcGauge,
  SeverityBadge,
  StatusBadge,
  TelemetryLineChart,
} from "@/components/ui/GlassPrimitives";
import TacticalMap, { type MapIncidentPoint } from "@/components/ui/TacticalMap";

interface Props {
  userName: string;
  role: string;
  incidents: MapIncidentPoint[];
  analytics: {
    total: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byCategory: Record<string, number>;
    bySource: Record<string, number>;
    resolvedCount: number;
  };
}

export default function CyberOverviewClient({
  userName,
  role,
  incidents,
  analytics,
}: Props) {
  const [query, setQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (severityFilter !== "ALL" && inc.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        inc.title.toLowerCase().includes(q) ||
        inc.referenceCode.toLowerCase().includes(q) ||
        (inc.senderOrSite ?? "").toLowerCase().includes(q) ||
        (inc.sourcePlatform ?? "").toLowerCase().includes(q)
      );
    });
  }, [incidents, query, severityFilter]);

  const highCount = analytics.bySeverity.high ?? 0;
  const needsInfo = analytics.byStatus.NEEDS_INFORMATION ?? 0;
  const activeCount =
    analytics.total -
    (analytics.byStatus.RESOLVED ?? 0) -
    (analytics.byStatus.REJECTED ?? 0) -
    (analytics.byStatus.DUPLICATE ?? 0);
  const completionPct =
    analytics.total > 0
      ? Math.round(((analytics.total - (analytics.byStatus.NEW ?? 0)) / analytics.total) * 100)
      : 100;

  const isStaff = ["reviewer", "responder", "admin"].includes(role);

  const telemetrySeries = [
    { label: "D-5", actual: Math.max(2, analytics.total - 3), baseline: 3 },
    { label: "D-4", actual: Math.max(3, analytics.total - 2), baseline: 4 },
    { label: "D-3", actual: Math.max(4, analytics.total - 1), baseline: 4 },
    { label: "D-2", actual: analytics.total + 1, baseline: 5 },
    { label: "D-1", actual: Math.max(2, highCount + 3), baseline: 4 },
    { label: "Now", actual: analytics.total, baseline: 5 },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            CyberSignal
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            {userName.split(" ")[0]} · {activeCount} active incidents · {highCount} high severity
          </p>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter ref, sender, source…"
            className="glass-input pl-8 pr-3 py-2 rounded-[10px] text-xs w-56 sm:w-64"
          />
        </div>
      </div>

      {/* Top 4 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <GlassPanel interactive className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Threat Level</span>
            <ShieldAlert className="w-4 h-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F59E0B]">
            {highCount >= 2 ? "Elevated" : "Guarded"}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">{highCount} high-risk reports</p>
        </GlassPanel>

        <GlassPanel interactive className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Active Incidents</span>
            <Activity className="w-4 h-4 text-[#FB7185]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">{activeCount}</p>
          <p className="mt-1 text-xs text-[#FB7185]">{needsInfo} awaiting info</p>
        </GlassPanel>

        <GlassPanel interactive className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Total Logged</span>
            <ShieldCheck className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white tabular-nums">{analytics.total}</p>
          <p className="mt-1 text-xs text-[#10B981]">{analytics.resolvedCount} resolved</p>
        </GlassPanel>

        <GlassPanel interactive className="p-5">
          <div className="flex items-center justify-between text-xs text-[#94A3B8]">
            <span>Top Source</span>
            <Radar className="w-4 h-4 text-[#22D3EE]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#22D3EE]">
            {Object.entries(analytics.bySource).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Email"}
          </p>
          <p className="mt-1 text-xs text-[#94A3B8]">Primary channel</p>
        </GlassPanel>
      </div>

      {/* Middle 3-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <IntegrityArcGauge
          score={completionPct}
          metrics={[
            { label: "Phishing", value: String(analytics.byCategory.phishing ?? 0) },
            { label: "URLs", value: String(analytics.byCategory.suspicious_url ?? 0) },
            { label: "Account", value: String(analytics.byCategory.account_security ?? 0) },
          ]}
        />

        <TelemetryLineChart title="Intake Trend" series={telemetrySeries} />

        <TacticalMap
          incidents={filtered}
          domain="cyber"
          heightClass="h-[260px]"
          showLayerTabs={false}
        />
      </div>

      {/* Bottom Connected Table */}
      <GlassPanel className="overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#22D3EE]" />
            <h2 className="text-sm font-semibold text-white">Recent Incidents</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "high", "medium", "low"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  severityFilter === sev
                    ? "bg-[#22D3EE]/18 text-[#22D3EE] border-[#22D3EE]/40"
                    : "bg-white/5 text-[#94A3B8] border-white/10 hover:text-white"
                }`}
              >
                {sev === "ALL" ? "All" : sev.toUpperCase()}
              </button>
            ))}
            <Link
              href={isStaff ? "/cyber/staff/queue" : "/cyber/my-reports"}
              className="text-xs font-semibold text-[#22D3EE] hover:underline inline-flex items-center gap-1 ml-2"
            >
              {isStaff ? "Triage Queue" : "All Reports"}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/8 text-[#94A3B8] uppercase tracking-wider text-[10px]">
                <th className="px-6 py-3">Ref</th>
                <th className="px-6 py-3">Incident</th>
                <th className="px-6 py-3">Source</th>
                <th className="px-6 py-3">Target</th>
                <th className="px-6 py-3">Severity</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {filtered.slice(0, 6).map((inc) => (
                <tr key={inc.id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="px-6 py-3.5 font-mono-ref font-semibold text-[#22D3EE] whitespace-nowrap">
                    {inc.referenceCode}
                  </td>
                  <td className="px-6 py-3.5 font-medium text-white max-w-xs truncate">
                    {inc.title}
                  </td>
                  <td className="px-6 py-3.5 text-[#CBD5E1]">
                    {inc.sourcePlatform ?? "—"}
                  </td>
                  <td className="px-6 py-3.5">
                    {inc.senderOrSite ? (
                      <code className="font-mono-ref text-[11px] px-2 py-0.5 rounded bg-black/40 border border-white/10 text-[#94A3B8]">
                        {inc.senderOrSite}
                      </code>
                    ) : (
                      <span className="text-[#64748B]">—</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5">
                    <SeverityBadge severity={inc.severity} />
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={inc.status} />
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <Link
                      href={`/cyber/incidents/${inc.id}`}
                      className="text-xs font-semibold text-[#22D3EE] hover:underline"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassPanel>
    </div>
  );
}
