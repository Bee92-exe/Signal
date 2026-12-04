"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Lock, Radar, Search } from "lucide-react";
import { GlassPanel, SeverityBadge, StatusBadge } from "@/components/ui/GlassPrimitives";
import type { MapIncidentPoint } from "@/components/ui/TacticalMap";

const AWARENESS_ADVISORIES = [
  {
    id: "adv-1",
    title: "Lookalike SSO Login Portals in Team Chats",
    category: "suspicious_url",
    severity: "high",
    summary:
      "Check domain spelling before entering MFA codes. Bookmark official sign-in URLs and report lookalike domains as plain text.",
  },
  {
    id: "adv-2",
    title: "Urgent Delivery SMS & Prize Claim Links",
    category: "phishing",
    severity: "medium",
    summary:
      "Unexpected SMS tracking requests asking for card verification are a common phishing pattern. Never tap unverified short links.",
  },
  {
    id: "adv-3",
    title: "Colleague Impersonation & Gift-Card Requests",
    category: "impersonation",
    severity: "medium",
    summary:
      "Verify unusual financial or gift-card requests out-of-band using a known phone number or internal directory.",
  },
];

export default function ThreatFeedClient({ incidents }: { incidents: MapIncidentPoint[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (filter !== "ALL" && inc.severity !== filter) return false;
      if (!q) return true;
      return (
        inc.title.toLowerCase().includes(q) ||
        inc.referenceCode.toLowerCase().includes(q) ||
        (inc.senderOrSite ?? "").toLowerCase().includes(q)
      );
    });
  }, [incidents, search, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-2.5">
            <Radar className="w-5 h-5 text-[#22D3EE]" />
            <h1 className="text-2xl font-bold text-white">Threat Feed</h1>
          </div>
          <p className="text-xs text-[#94A3B8] mt-1">
            Curated awareness advisories and public-safe incident summaries.
          </p>
        </div>
      </div>

      {/* Curated advisories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {AWARENESS_ADVISORIES.map((adv) => (
          <GlassPanel key={adv.id} interactive className="p-5 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] uppercase tracking-wider font-semibold text-[#22D3EE]">
                  Advisory
                </span>
                <SeverityBadge severity={adv.severity} />
              </div>
              <h2 className="text-sm font-bold text-white">{adv.title}</h2>
              <p className="mt-2 text-xs text-[#94A3B8] leading-relaxed">{adv.summary}</p>
            </div>
          </GlassPanel>
        ))}
      </div>

      {/* Reported public-safe cyber feed */}
      <GlassPanel className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reported indicators…"
              className="glass-input w-full pl-9 pr-3 py-2 rounded-[10px] text-xs"
            />
          </div>
          <div className="flex gap-2">
            {(["ALL", "high", "medium", "low"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setFilter(sev)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  filter === sev
                    ? "bg-[#22D3EE]/18 text-[#22D3EE] border-[#22D3EE]/40"
                    : "glass-subcard text-[#94A3B8]"
                }`}
              >
                {sev === "ALL" ? "All" : sev.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((inc) => (
            <div
              key={inc.id}
              className="glass-subcard rounded-[14px] p-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-ref text-xs font-bold text-[#22D3EE]">
                    {inc.referenceCode}
                  </span>
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.status} />
                </div>
                <h3 className="text-sm font-semibold text-white">{inc.title}</h3>
                {inc.senderOrSite && (
                  <p className="text-xs text-[#94A3B8] flex items-center gap-1.5">
                    <Lock className="w-3 h-3 text-[#22D3EE]" />
                    <code className="font-mono-ref text-white/90">{inc.senderOrSite}</code>
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
                <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>{inc.sourcePlatform ?? "Digital"}</span>
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
