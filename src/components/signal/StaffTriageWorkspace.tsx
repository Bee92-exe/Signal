"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Lock,
  MapPin,
  Search,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import { apiFetch } from "@/lib/api";
import { GlassPanel, SeverityBadge, StatusBadge } from "@/components/ui/GlassPrimitives";
import TacticalMap, { type MapIncidentPoint } from "@/components/ui/TacticalMap";

export interface TriageQueueItem extends MapIncidentPoint {
  reporter: { name: string };
  assignedTo?: { id: string; name: string } | null;
  _count?: { updates: number; attachments: number };
}

export default function StaffTriageWorkspace({
  config,
  incidents,
  staffUsers,
}: {
  config: DomainConfig;
  incidents: TriageQueueItem[];
  staffUsers: { id: string; name: string; role: string }[];
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState<string>(incidents[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState("ALL");
  const [busy, setBusy] = useState(false);
  const [quickNote, setQuickNote] = useState("");
  const [actionError, setActionError] = useState("");

  const filtered = useMemo(() => {    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (statusTab !== "ALL" && inc.status !== statusTab) return false;
      if (!q) return true;
      return (
        inc.referenceCode.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        (inc.locationText ?? "").toLowerCase().includes(q)
      );
    });
  }, [incidents, search, statusTab]);

  const active = useMemo(
    () => filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  async function quickAction(nextStatus: string, isPublic = true) {
    if (!active) return;
    setBusy(true);
    setActionError("");
    try {
      const res = await apiFetch(`/api/staff/incidents/${active.id}/status`, {
        method: "POST",
        body: JSON.stringify({
          status: nextStatus,
          note: quickNote.trim() || undefined,
          isPublic,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setActionError(data.error?.message ?? "Action failed.");
        return;
      }
      setQuickNote("");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function quickAssign(assigneeId: string) {
    if (!active) return;
    setBusy(true);
    setActionError("");
    try {
      const res = await apiFetch(`/api/staff/incidents/${active.id}/assign`, {
        method: "POST",
        body: JSON.stringify({ assigneeId: assigneeId || null }),
      });
      if (!res.ok) {
        const data = await res.json();
        setActionError(data.error?.message ?? "Assignment failed.");
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top command header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-1">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-[var(--accent)]" />
          <h1 className="text-2xl font-bold text-white">
            {config.domain === "street" ? "Dispatch Queue" : "Triage Queue"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "NEW", "UNDER_REVIEW", "NEEDS_INFORMATION", "ASSIGNED", "IN_PROGRESS"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusTab(st)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  statusTab === st
                    ? "bg-[var(--accent)]/20 text-[var(--accent)] border-[var(--accent)]/40"
                    : "glass-subcard text-[#94A3B8] hover:text-white"
                }`}
              >
                {st === "ALL" ? `All (${incidents.length})` : st.replace(/_/g, " ")}
              </button>
            )
          )}
        </div>
      </div>

      {/* 3-Column Dispatch Workspace (stacks cleanly at 1024px, 3-col at 1280px+) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Scrollable Alert / Incident List */}
        <GlassPanel className="lg:col-span-5 xl:col-span-4 p-4 flex flex-col max-h-[680px]">
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter queue…"
              className="glass-input w-full pl-8 pr-3 py-2 rounded-[10px] text-xs"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filtered.map((inc) => {
              const isSelected = active?.id === inc.id;
              const sevColor =
                inc.severity === "high"
                  ? "border-l-[#FB7185]"
                  : inc.severity === "medium"
                  ? "border-l-[#F59E0B]"
                  : "border-l-[#00D4B4]";
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => { setSelectedId(inc.id); setActionError(""); }}
                  className={`w-full text-left rounded-[12px] p-3 border-l-4 transition-all ${sevColor} ${
                    isSelected
                      ? "bg-white/12 border border-white/25 shadow-[0_0_20px_var(--accent-glow)]"
                      : "glass-subcard hover:bg-white/8"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-ref text-[11px] font-bold text-[var(--accent)]">
                      {inc.referenceCode}
                    </span>
                    <StatusBadge status={inc.status} />
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-white line-clamp-1">
                    {inc.title}
                  </p>
                  <p className="mt-1 text-[11px] text-[#94A3B8] truncate">
                    {new Date(inc.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · {inc.assignedTo?.name ?? "Unassigned"}
                  </p>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-xs text-[#94A3B8] text-center py-8">
                No reports match current filters.
              </p>
            )}
          </div>
        </GlassPanel>

        {/* Center: Interactive Map / Telemetry Canvas */}
        <div className="lg:col-span-7 xl:col-span-5 flex flex-col gap-4">
          <TacticalMap
            incidents={filtered}
            domain={config.domain}
            selectedId={active?.id ?? null}
            onSelectIncident={(inc) => setSelectedId(inc.id)}
            heightClass="h-[380px]"
          />

          {active && (
            <GlassPanel className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono-ref text-xs font-bold text-[var(--accent)]">
                    {active.referenceCode}
                  </span>
                  <Link
                    href={`${config.basePath}/incidents/${active.id}`}
                    className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                  >
                    Full Detail &amp; Notes <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                <h2 className="text-base font-bold text-white">{active.title}</h2>
                <p className="mt-1.5 text-xs text-[#CBD5E1] leading-relaxed">
                  {active.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-[#94A3B8]">
                {config.domain === "street" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00D4B4]" />
                    {active.locationText ?? "No location"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#22D3EE]" />
                    {active.sourcePlatform} ·{" "}
                    <code className="font-mono-ref text-white">
                      {active.senderOrSite ?? "no target"}
                    </code>
                  </span>
                )}
                <span>Reporter: {active.reporter.name}</span>
              </div>
            </GlassPanel>
          )}
        </div>

        {/* Right: Quick Triage & Dispatch Controls */}
        <GlassPanel className="lg:col-span-12 xl:col-span-3 p-5 flex flex-col justify-between gap-4">
          {active ? (
            <>
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.08em] font-semibold text-[#94A3B8]">
                    Active Selection
                  </p>
                  {actionError && (
                    <p className="mt-2 text-xs text-[#FB7185] bg-[#FB7185]/12 border border-[#FB7185]/30 rounded-lg px-2.5 py-1.5">
                      {actionError}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <SeverityBadge severity={active.severity} />
                    <StatusBadge status={active.status} />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quick-assign"
                    className="block text-[11px] font-semibold text-[#CBD5E1] mb-1.5 flex items-center gap-1.5"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
                    Assign Staff Member
                  </label>
                  <select
                    id="quick-assign"
                    disabled={busy}
                    value={active.assignedTo?.id ?? ""}
                    onChange={(e) => void quickAssign(e.target.value)}
                    className="glass-input w-full px-3 py-2 rounded-[10px] text-xs"
                  >
                    <option value="" className="bg-[#161C26]">
                      Unassigned
                    </option>
                    {staffUsers.map((u) => (
                      <option key={u.id} value={u.id} className="bg-[#161C26]">
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="quick-note"
                    className="block text-[11px] font-semibold text-[#CBD5E1] mb-1.5"
                  >
                    Transition Note (optional)
                  </label>
                  <textarea
                    id="quick-note"
                    rows={3}
                    value={quickNote}
                    onChange={(e) => setQuickNote(e.target.value)}
                    placeholder="Optional message recorded in audit log…"
                    className="glass-input w-full px-3 py-2 rounded-[10px] text-xs"
                  />
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] uppercase tracking-[0.08em] font-semibold text-[#94A3B8]">
                    Status Actions
                  </p>
                  {actionError && (
                    <p role="alert" className="text-xs text-[#FB7185] bg-[#FB7185]/12 border border-[#FB7185]/30 rounded-[8px] px-3 py-2">
                      {actionError}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickAction("UNDER_REVIEW")}
                      className="py-2 px-2 rounded-[10px] glass-subcard text-[11px] font-semibold text-[#F59E0B] hover:border-[#F59E0B]/40 disabled:opacity-50"
                    >
                      Review
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickAction("NEEDS_INFORMATION")}
                      className="py-2 px-2 rounded-[10px] glass-subcard text-[11px] font-semibold text-[#FB7185] hover:border-[#FB7185]/40 disabled:opacity-50"
                    >
                      Need Info
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickAction("IN_PROGRESS")}
                      className="py-2 px-2 rounded-[10px] glass-subcard text-[11px] font-semibold text-[#C084FC] hover:border-[#C084FC]/40 disabled:opacity-50"
                    >
                      In Progress
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void quickAction("RESOLVED")}
                      className="btn-glossy-theme py-2 px-2 rounded-[10px] text-[11px] disabled:opacity-50"
                    >
                      Resolve
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-[#94A3B8]">Select a report to triage.</p>
          )}
        </GlassPanel>
      </div>
    </div>
  );
}
