"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Filter, Inbox, Plus, Search } from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import { EmptyState, GlassPanel, SeverityBadge, StatusBadge } from "@/components/ui/GlassPrimitives";

export interface IncidentListItem {
  id: string;
  referenceCode: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  locationText?: string | null;
  sourcePlatform?: string | null;
  senderOrSite?: string | null;
  createdAt: string | Date;
  assignedTo?: { id: string; name: string } | null;
}

export default function IncidentListClient({
  config,
  incidents,
  heading,
  subtitle,
  emptyTitle,
  emptyDescription,
}: {
  config: DomainConfig;
  incidents: IncidentListItem[];
  heading: string;
  subtitle: string;
  emptyTitle: string;
  emptyDescription: string;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  const catLabels = useMemo(
    () => Object.fromEntries(config.categories.map((c) => [c.value, c.label])),
    [config.categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (statusFilter !== "ALL" && inc.status !== statusFilter) return false;
      if (severityFilter !== "ALL" && inc.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        inc.referenceCode.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.description.toLowerCase().includes(q) ||
        (inc.locationText ?? "").toLowerCase().includes(q) ||
        (inc.senderOrSite ?? "").toLowerCase().includes(q)
      );
    });
  }, [incidents, search, statusFilter, severityFilter]);

  const statusChips = ["ALL", "NEW", "UNDER_REVIEW", "NEEDS_INFORMATION", "ASSIGNED", "IN_PROGRESS", "RESOLVED"];

  return (
    <div className="space-y-5">
      <div className="px-1">
        <h1 className="text-2xl font-bold text-white">{heading}</h1>
        <p className="text-xs text-[#94A3B8] mt-1">{subtitle}</p>
      </div>

      {/* Filter strip */}
      <GlassPanel className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference ID, title, location…"
              className="glass-input w-full pl-9 pr-3 py-2 rounded-[10px] text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-[#94A3B8]" />
            {(["ALL", "high", "medium", "low"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  severityFilter === sev
                    ? "bg-[var(--accent)]/18 text-[var(--accent)] border-[var(--accent)]/40"
                    : "glass-subcard text-[#94A3B8] hover:text-white"
                }`}
              >
                {sev === "ALL" ? "All Risk" : sev.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {statusChips.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                statusFilter === st
                  ? "bg-white/14 text-white border border-white/25"
                  : "text-[#94A3B8] hover:text-white hover:bg-white/6 border border-transparent"
              }`}
            >
              {st === "ALL" ? `All (${incidents.length})` : st.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      </GlassPanel>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Inbox className="w-6 h-6" />}
          title={emptyTitle}
          description={emptyDescription}
          action={
            <Link
              href={`${config.basePath}/report`}
              className="btn-glossy-theme px-4 py-2 rounded-[10px] text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Report {config.incidentNoun}
            </Link>
          }
        />
      ) : (
        <GlassPanel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#94A3B8] uppercase tracking-wider text-[10px]">
                  <th className="px-5 py-3.5">Ref</th>
                  <th className="px-5 py-3.5">Summary</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">
                    {config.domain === "street" ? "Location" : "Source"}
                  </th>
                  <th className="px-5 py-3.5">Severity</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Assignee</th>
                  <th className="px-5 py-3.5 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {filtered.map((inc) => (
                  <tr key={inc.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="px-5 py-3.5 font-mono-ref font-semibold text-[var(--accent)] whitespace-nowrap">
                      {inc.referenceCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <Link
                        href={`${config.basePath}/incidents/${inc.id}`}
                        className="font-semibold text-white hover:text-[var(--accent)] transition-colors block max-w-xs truncate"
                      >
                        {inc.title}
                      </Link>
                      <span className="text-[11px] text-[#94A3B8]">
                        {new Date(inc.createdAt).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#CBD5E1]">
                      {catLabels[inc.category] ?? inc.category}
                    </td>
                    <td className="px-5 py-3.5 text-[#94A3B8] max-w-[180px] truncate">
                      {config.domain === "street"
                        ? inc.locationText ?? "—"
                        : inc.sourcePlatform ?? "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={inc.status} />
                    </td>
                    <td className="px-5 py-3.5 text-[#CBD5E1]">
                      {inc.assignedTo?.name ?? "Unassigned"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`${config.basePath}/incidents/${inc.id}`}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline"
                      >
                        Detail <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassPanel>
      )}
    </div>
  );
}
