"use client";

import React from "react";
import { CheckCircle2, Lock, MessageSquare, Radio, UserCheck } from "lucide-react";

export interface TimelineEventItem {
  id: string;
  eventType: string;
  oldValue?: string | null;
  newValue?: string | null;
  note?: string | null;
  isPublic: boolean;
  createdAt: string | Date;
  actor?: { name: string; role: string } | null;
}

export interface UpdateNoteItem {
  id: string;
  body: string;
  visibility: string;
  createdAt: string | Date;
  author?: { name: string; role: string } | null;
}

function formatEventTitle(ev: TimelineEventItem): string {
  try {
    const next = ev.newValue ? JSON.parse(ev.newValue) : null;
    if (ev.eventType === "submitted") return "Report Submitted";
    if (ev.eventType === "assigned") {
      return next?.assigneeName ? `Assigned to ${next.assigneeName}` : "Assignment Updated";
    }
    if (ev.eventType === "info_requested") return "More Information Requested";
    if (ev.eventType === "info_added") return "Reporter Added Information";
    if (ev.eventType === "severity_changed") return `Severity → ${next?.severity ?? ""}`;
    if (ev.eventType === "status_changed") {
      return `Status → ${String(next?.status ?? "").replace(/_/g, " ")}`;
    }
    if (ev.eventType === "note_added") return ev.isPublic ? "Public Update Posted" : "Internal Staff Note";
  } catch {
    // ignore malformed JSON
  }
  return ev.eventType.replace(/_/g, " ");
}

function eventDotColor(ev: TimelineEventItem): string {
  if (ev.eventType === "submitted") return "#FB7185";
  if (ev.eventType === "info_requested") return "#F59E0B";
  if (ev.eventType === "assigned") return "#38BDF8";
  if (ev.newValue?.includes("RESOLVED")) return "#10B981";
  return "#00D4B4";
}

export default function IncidentTimeline({
  events,
  updates,
}: {
  events: TimelineEventItem[];
  updates: UpdateNoteItem[];
}) {
  return (
    <div className="flex flex-col gap-5">
      {/* Vertical Audit Timeline (inspired by SS 4 Response Timeline) */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8] mb-3 flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-[var(--accent)]" />
          Response Timeline
        </h3>
        <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-white/12">
          {events.map((ev) => {
            const dot = eventDotColor(ev);
            return (
              <div key={ev.id} className="relative">
                <span
                  className="absolute -left-5 top-1 w-3.5 h-3.5 rounded-full border-2 border-[#0E1219]"
                  style={{
                    backgroundColor: dot,
                    boxShadow: `0 0 10px ${dot}`,
                  }}
                />
                <div className="glass-subcard rounded-[12px] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white">
                      {formatEventTitle(ev)}
                    </span>
                    {!ev.isPublic && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-400/25">
                        <Lock className="w-2.5 h-2.5" /> Internal
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#94A3B8]">
                    {ev.actor ? `${ev.actor.name} (${ev.actor.role}) · ` : ""}
                    {new Date(ev.createdAt).toLocaleString()}
                  </p>
                  {ev.note && (
                    <p className="mt-2 text-xs text-[#CBD5E1] bg-black/25 rounded-lg p-2 border border-white/5">
                      {ev.note}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Public & Internal Notes */}
      {updates.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8] mb-2.5 flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5 text-[var(--accent)]" />
            Updates & Notes ({updates.length})
          </h3>
          <div className="space-y-2.5">
            {updates.map((u) => (
              <div
                key={u.id}
                className={`rounded-[12px] p-3 border ${
                  u.visibility === "internal"
                    ? "bg-amber-500/10 border-amber-400/25"
                    : "glass-subcard border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                  <span className="font-medium text-white flex items-center gap-1.5">
                    {u.visibility === "internal" ? (
                      <Lock className="w-3 h-3 text-amber-300" />
                    ) : (
                      <UserCheck className="w-3 h-3 text-[var(--accent)]" />
                    )}
                    {u.author?.name ?? "User"}
                  </span>
                  <span>{new Date(u.createdAt).toLocaleString()}</span>
                </div>
                <p className="mt-1.5 text-xs text-[#E2E8F0] leading-relaxed whitespace-pre-wrap">
                  {u.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {events.length === 0 && (
        <div className="text-xs text-[#94A3B8] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> No timeline events recorded yet.
        </div>
      )}
    </div>
  );
}
