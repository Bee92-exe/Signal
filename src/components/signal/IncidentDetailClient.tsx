"use client";

import React, { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import { apiFetch } from "@/lib/api";
import { GlassPanel, SeverityBadge, StatusBadge } from "@/components/ui/GlassPrimitives";
import IncidentTimeline, {
  type TimelineEventItem,
  type UpdateNoteItem,
} from "@/components/ui/IncidentTimeline";
import TacticalMap from "@/components/ui/TacticalMap";

interface IncidentDetailData {
  id: string;
  referenceCode: string;
  domain: "street" | "cyber";
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  locationText?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  sourcePlatform?: string | null;
  senderOrSite?: string | null;
  observedAt?: string | Date | null;
  userActionTaken?: boolean;
  isDemo?: boolean;
  createdAt: string | Date;
  reporter: { id: string; name: string };
  assignedTo?: { id: string; name: string } | null;
  attachments: { id: string; originalName: string; mimeType: string; sizeBytes: number }[];
  events: TimelineEventItem[];
  updates: UpdateNoteItem[];
}

const STAFF_STATUSES = [
  { value: "NEW", label: "New" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "NEEDS_INFORMATION", label: "Needs Information" },
  { value: "ASSIGNED", label: "Assigned" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "REJECTED", label: "Not Accepted" },
  { value: "DUPLICATE", label: "Duplicate" },
];

export default function IncidentDetailClient({
  config,
  incident,
  viewerRole,
  staffUsers,
}: {
  config: DomainConfig;
  incident: IncidentDetailData;
  viewerRole: string;
  staffUsers: { id: string; name: string; role: string }[];
}) {
  const router = useRouter();
  const isStaff = ["reviewer", "responder", "admin"].includes(viewerRole);
  const isStreet = config.domain === "street";

  const [noteBody, setNoteBody] = useState("");
  const [visibility, setVisibility] = useState<"public" | "internal">("public");
  const [nextStatus, setNextStatus] = useState(incident.status);
  const [nextSeverity, setNextSeverity] = useState(incident.severity);
  const [assigneeId, setAssigneeId] = useState(incident.assignedTo?.id ?? "");
  const [statusNote, setStatusNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  const catLabel =
    config.categories.find((c) => c.value === incident.category)?.label ?? incident.category;

  async function handlePostUpdate(e: FormEvent) {
    e.preventDefault();
    if (!noteBody.trim()) return;
    setBusy(true);
    setFeedback("");
    try {
      const res = await apiFetch(`/api/incidents/${incident.id}/updates`, {
        method: "POST",
        body: JSON.stringify({
          body: noteBody,
          visibility: isStaff ? visibility : "public",
        }),
      });
      if (res.ok) {
        setNoteBody("");
        setFeedback("Update recorded.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleStaffUpdate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback("");
    try {
      if (assigneeId !== (incident.assignedTo?.id ?? "")) {
        await apiFetch(`/api/staff/incidents/${incident.id}/assign`, {
          method: "POST",
          body: JSON.stringify({ assigneeId: assigneeId || null }),
        });
      }
      await apiFetch(`/api/staff/incidents/${incident.id}/status`, {
        method: "POST",
        body: JSON.stringify({
          status: nextStatus,
          severity: nextSeverity,
          note: statusNote.trim() || undefined,
          isPublic: true,
        }),
      });
      setStatusNote("");
      setFeedback("Incident triage updated.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top breadcrumb + ref header */}
      <GlassPanel className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href={isStaff ? `${config.basePath}/staff/queue` : `${config.basePath}/my-reports`}
            className="p-2 rounded-[10px] glass-subcard text-[#CBD5E1] hover:text-white"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-ref text-xs font-bold text-[var(--accent)]">
                {incident.referenceCode}
              </span>
              <StatusBadge status={incident.status} />
              <SeverityBadge severity={incident.severity} />
              {incident.isDemo && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/8 text-[#94A3B8] border border-white/10">
                  Demo Record
                </span>
              )}
            </div>
            <h1 className="text-xl font-bold text-white mt-1">{incident.title}</h1>
          </div>
        </div>

        <div className="text-xs text-[#94A3B8] flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
            {new Date(incident.createdAt).toLocaleString()}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[var(--accent)]" />
            {incident.assignedTo?.name ?? "Unassigned"}
          </span>
        </div>
      </GlassPanel>

      {feedback && (
        <div className="glass-panel rounded-[12px] px-4 py-2.5 text-xs text-[#10B981] border-[#10B981]/35">
          {feedback}
        </div>
      )}

      {/* Main 12-col split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Center Details + Map/Evidence */}
        <div className="lg:col-span-7 space-y-5">
          <GlassPanel className="p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#94A3B8]">
              <span className="px-2.5 py-1 rounded-lg glass-subcard text-white font-semibold">
                {catLabel}
              </span>
              <span>Reported by {incident.reporter.name}</span>
              {!isStreet && incident.sourcePlatform && (
                <span>Source: {incident.sourcePlatform}</span>
              )}
            </div>

            <p className="text-sm text-[#E2E8F0] leading-relaxed whitespace-pre-wrap">
              {incident.description}
            </p>

            {/* Domain-specific safe details */}
            {isStreet && incident.locationText && (
              <div className="glass-subcard rounded-[12px] p-3.5 flex items-center gap-2.5 text-xs text-[#CBD5E1]">
                <MapPin className="w-4 h-4 text-[#00D4B4] shrink-0" />
                <span>{incident.locationText}</span>
              </div>
            )}

            {!isStreet && (
              <div className="glass-subcard rounded-[12px] p-4 space-y-2.5 border border-[#22D3EE]/20">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
                  <Lock className="w-3.5 h-3.5" />
                  Safe Evidence Inspector (Plain Text Only)
                </div>
                {incident.senderOrSite ? (
                  <div className="text-xs text-[#94A3B8]">
                    Reported Sender / Site:{" "}
                    <code className="font-mono-ref px-2 py-0.5 rounded bg-black/50 text-white border border-white/10 select-all">
                      {incident.senderOrSite}
                    </code>
                  </div>
                ) : (
                  <p className="text-xs text-[#94A3B8]">No sender or URL provided.</p>
                )}
                {incident.userActionTaken && (
                  <p className="text-xs text-[#10B981] flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Reporter indicated password rotation / provider contact completed.
                  </p>
                )}
              </div>
            )}

            {incident.attachments.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8] mb-2">
                  Attached Evidence Metadata
                </h3>
                <div className="space-y-2">
                  {incident.attachments.map((att) => (
                    <div
                      key={att.id}
                      className="glass-subcard rounded-[10px] px-3.5 py-2.5 flex items-center justify-between text-xs"
                    >
                      <span className="flex items-center gap-2 text-white font-medium">
                        <FileText className="w-4 h-4 text-[var(--accent)]" />
                        {att.originalName}
                      </span>
                      <span className="text-[#94A3B8]">
                        {att.mimeType} · {Math.max(1, Math.round(att.sizeBytes / 1024))} KB
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GlassPanel>

          {isStreet && (
            <TacticalMap
              incidents={[incident]}
              domain="street"
              selectedId={incident.id}
              heightClass="h-[280px]"
              showLayerTabs={false}
            />
          )}

          {/* Add update / comment box */}
          <GlassPanel className="p-6">
            <h3 className="text-sm font-semibold text-white mb-3">
              {isStaff ? "Post Update or Internal Note" : "Add Follow-up Information"}
            </h3>
            <form onSubmit={handlePostUpdate} className="space-y-3">
              {isStaff && (
                <div className="flex items-center gap-2">
                  {(["public", "internal"] as const).map((vis) => (
                    <button
                      key={vis}
                      type="button"
                      onClick={() => setVisibility(vis)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        visibility === vis
                          ? vis === "internal"
                            ? "bg-amber-500/20 text-amber-200 border-amber-400/40"
                            : "bg-[var(--accent)]/20 text-[var(--accent)] border-[var(--accent)]/40"
                          : "glass-subcard text-[#94A3B8]"
                      }`}
                    >
                      {vis === "internal" ? "Internal Staff Only" : "Public Update"}
                    </button>
                  ))}
                </div>
              )}

              <textarea
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder={
                  incident.status === "NEEDS_INFORMATION" && !isStaff
                    ? "Provide the additional details requested by the reviewer…"
                    : "Write an update…"
                }
                className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
              <button
                type="submit"
                disabled={busy || !noteBody.trim()}
                className="btn-glossy-theme px-4 py-2 rounded-[10px] text-xs inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {busy ? "Saving…" : "Send Update"}
              </button>
            </form>
          </GlassPanel>
        </div>

        {/* Right: Staff Triage Controls + Response Timeline */}
        <div className="lg:col-span-5 space-y-5">
          {isStaff && (
            <GlassPanel className="p-6">
              <h2 className="text-sm font-semibold text-white mb-4">Staff Review Actions</h2>
              <form onSubmit={handleStaffUpdate} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="status" className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Status
                    </label>
                    <select
                      id="status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="glass-input w-full px-3 py-2 rounded-[10px] text-xs"
                    >
                      {STAFF_STATUSES.map((s) => (
                        <option key={s.value} value={s.value} className="bg-[#161C26]">
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="severity" className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                      Severity
                    </label>
                    <select
                      id="severity"
                      value={nextSeverity}
                      onChange={(e) => setNextSeverity(e.target.value)}
                      className="glass-input w-full px-3 py-2 rounded-[10px] text-xs"
                    >
                      <option value="low" className="bg-[#161C26]">Low</option>
                      <option value="medium" className="bg-[#161C26]">Medium</option>
                      <option value="high" className="bg-[#161C26]">High</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="assignee" className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                    Assign Reviewer / Responder
                  </label>
                  <select
                    id="assignee"
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="glass-input w-full px-3 py-2 rounded-[10px] text-xs"
                  >
                    <option value="" className="bg-[#161C26]">Unassigned</option>
                    {staffUsers.map((u) => (
                      <option key={u.id} value={u.id} className="bg-[#161C26]">
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="statusNote" className="block text-[11px] font-semibold text-[#94A3B8] mb-1">
                    Public Status Note (optional)
                  </label>
                  <input
                    id="statusNote"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Reason for status change…"
                    className="glass-input w-full px-3 py-2 rounded-[10px] text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="btn-glossy-theme w-full py-2.5 rounded-[10px] text-xs disabled:opacity-50"
                >
                  {busy ? "Applying…" : "Save Triage Changes"}
                </button>
              </form>
            </GlassPanel>
          )}

          <GlassPanel className="p-6">
            <IncidentTimeline events={incident.events} updates={incident.updates} />
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
