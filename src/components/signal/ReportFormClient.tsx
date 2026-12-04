"use client";

import React, { useState, FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  FileUp,
  Lock,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import { apiFetch } from "@/lib/api";
import { GlassPanel } from "@/components/ui/GlassPrimitives";
import TacticalMap, { type MapIncidentPoint } from "@/components/ui/TacticalMap";

interface Props {
  config: DomainConfig;
  existingIncidents?: MapIncidentPoint[];
}

export default function ReportFormClient({ config, existingIncidents = [] }: Props) {
  const isStreet = config.domain === "street";

  const [category, setCategory] = useState(config.categories[0]?.value ?? "other");
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [pickedCoords, setPickedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [sourcePlatform, setSourcePlatform] = useState("Email");
  const [senderOrSite, setSenderOrSite] = useState("");
  const [observedAt, setObservedAt] = useState("");
  const [userActionTaken, setUserActionTaken] = useState(false);
  const [attachment, setAttachment] = useState<{
    originalName: string;
    mimeType: string;
    sizeBytes: number;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ id: string; referenceCode: string; title: string } | null>(
    null
  );

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) {
      setAttachment(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Attachment exceeds 5 MB limit.");
      e.target.value = "";
      return;
    }
    const mime =
      file.type ||
      (file.name.endsWith(".eml")
        ? "message/rfc822"
        : file.name.endsWith(".txt")
        ? "text/plain"
        : "application/octet-stream");
    setAttachment({
      originalName: file.name,
      mimeType: mime,
      sizeBytes: file.size,
    });
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setError("Browser geolocation unavailable. Enter location manually or click the map.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setPickedCoords({ lat, lng });
        if (!locationText) {
          setLocationText(`GPS Location (${lat}, ${lng})`);
        }
      },
      () => {
        setError("Location permission denied. You can click the map or type an address instead.");
      }
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/incidents", {
        method: "POST",
        body: JSON.stringify({
          domain: config.domain,
          category,
          severity,
          title,
          description,
          locationText: isStreet ? locationText : undefined,
          latitude: isStreet && pickedCoords ? pickedCoords.lat : undefined,
          longitude: isStreet && pickedCoords ? pickedCoords.lng : undefined,
          sourcePlatform: !isStreet ? sourcePlatform : undefined,
          senderOrSite: !isStreet ? senderOrSite : undefined,
          observedAt: !isStreet && observedAt ? observedAt : undefined,
          userActionTaken: !isStreet ? userActionTaken : false,
          attachment: attachment ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message ?? "Failed to submit report.");
        return;
      }
      setCreated(data.incident);
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    return (
      <GlassPanel className="max-w-xl mx-auto p-8 text-center">
        <div className="w-14 h-14 rounded-2xl mx-auto bg-[#10B981]/18 border border-[#10B981]/40 text-[#10B981] flex items-center justify-center mb-4 shadow-[0_0_24px_rgba(16,185,129,0.35)]">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <span className="font-mono-ref text-xs px-3 py-1 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] border border-[var(--accent)]/35 font-semibold">
          {created.referenceCode}
        </span>
        <h1 className="text-2xl font-bold text-white mt-4">
          {config.incidentNoun} Report Logged
        </h1>
        <p className="text-sm text-[#94A3B8] mt-2">
          “{created.title}” has been saved and queued for review.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`${config.basePath}/incidents/${created.id}`}
            className="btn-glossy-theme px-5 py-2.5 rounded-[10px] text-xs"
          >
            Track {created.referenceCode} →
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreated(null);
              setTitle("");
              setDescription("");
              setLocationText("");
              setSenderOrSite("");
              setAttachment(null);
            }}
            className="px-5 py-2.5 rounded-[10px] glass-subcard text-xs font-semibold text-white"
          >
            Submit Another
          </button>
        </div>
      </GlassPanel>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">
          {isStreet ? "Report a Public Hazard" : "Report Suspicious Digital Activity"}
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">{config.tagline}</p>
      </div>

      {config.safetyNotice && (
        <div className="rounded-[12px] px-4 py-3 bg-amber-500/10 border border-amber-400/25 flex items-center gap-2.5 text-xs text-amber-200 max-w-3xl">
          <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{config.safetyNotice}</span>
        </div>
      )}

      {/* Split layout (inspired by Screenshot 3 for StreetSignal, centered glass for CyberSignal) */}
      <div className={isStreet ? "grid grid-cols-1 lg:grid-cols-12 gap-5 items-start" : "max-w-3xl"}>
        {isStreet && (
          <div className="lg:col-span-7">
            <TacticalMap
              incidents={existingIncidents}
              domain="street"
              selectableLocation
              pickedCoords={pickedCoords}
              onPickLocation={(c) => {
                setPickedCoords({ lat: c.lat, lng: c.lng });
                if (!locationText.trim() || locationText.startsWith("Demo Sector")) {
                  setLocationText(c.label);
                }
              }}
              heightClass="h-[460px] lg:h-[580px]"
            />
          </div>
        )}

        <GlassPanel className={isStreet ? "lg:col-span-5 p-6" : "p-6 sm:p-8"}>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="text-xs text-[#FB7185] bg-[#FB7185]/12 border border-[#FB7185]/30 rounded-[10px] px-3.5 py-2.5"
              >
                {error}
              </div>
            )}

            {/* Category chip grid (inspired by Screenshot 3) */}
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-2">
                {isStreet ? "Hazard Category" : "Incident Type"}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {config.categories.map((cat) => {
                  const active = category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCategory(cat.value)}
                      className={`px-3 py-2 rounded-[10px] text-xs font-semibold text-left border transition-all ${
                        active
                          ? "bg-[var(--accent)]/18 text-[var(--accent)] border-[var(--accent)]/50 shadow-[0_0_16px_var(--accent-glow)]"
                          : "glass-subcard text-[#CBD5E1] hover:text-white"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                Short Title
              </label>
              <input
                id="title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  isStreet
                    ? "e.g., Large pothole near bus stop"
                    : "e.g., Phishing email impersonating bank"
                }
                className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
              />
            </div>

            {/* Domain-specific location or source platform */}
            {isStreet ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="locationText" className="text-xs font-semibold text-[#CBD5E1]">
                    Location / Landmark
                  </label>
                  <button
                    type="button"
                    onClick={handleUseMyLocation}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00D4B4] hover:underline"
                  >
                    <Crosshair className="w-3 h-3" /> Use my GPS
                  </button>
                </div>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="locationText"
                    required
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    placeholder="Enter street address or click map to pin…"
                    className="glass-input w-full pl-9 pr-3.5 py-2.5 rounded-[10px] text-sm"
                  />
                </div>
                {pickedCoords && (
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#00D4B4] bg-[#00D4B4]/10 border border-[#00D4B4]/25 rounded-lg px-2.5 py-1">
                    <span className="font-mono-ref">
                      Pin: {pickedCoords.lat.toFixed(4)}, {pickedCoords.lng.toFixed(4)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPickedCoords(null)}
                      className="text-[#94A3B8] hover:text-white font-semibold"
                    >
                      Clear pin
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sourcePlatform" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                    Source Platform
                  </label>
                  <select
                    id="sourcePlatform"
                    value={sourcePlatform}
                    onChange={(e) => setSourcePlatform(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
                  >
                    {["Email", "SMS", "Social", "Website", "Other"].map((opt) => (
                      <option key={opt} value={opt} className="bg-[#161C26]">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="observedAt" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                    Observed At (optional)
                  </label>
                  <input
                    id="observedAt"
                    type="datetime-local"
                    value={observedAt}
                    onChange={(e) => setObservedAt(e.target.value)}
                    className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
                  />
                </div>
              </div>
            )}

            {!isStreet && (
              <div>
                <label htmlFor="senderOrSite" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                  Sender / URL (optional · stored as plain text)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="senderOrSite"
                    value={senderOrSite}
                    onChange={(e) => setSenderOrSite(e.target.value)}
                    placeholder="suspicious@example.test (never clicked or visited)"
                    className="glass-input font-mono-ref w-full pl-9 pr-3.5 py-2.5 rounded-[10px] text-xs"
                  />
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                Description
              </label>
              <textarea
                id="description"
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  isStreet
                    ? "Describe the hazard, nearby landmarks, and risk to passersby…"
                    : "Explain what happened. Do NOT include passwords, OTPs, or recovery codes…"
                }
                className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm resize-y"
              />
            </div>

            {/* Severity */}
            <div>
              <label className="block text-xs font-semibold text-[#CBD5E1] mb-2">
                Severity
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["low", "medium", "high"] as const).map((lvl) => {
                  const active = severity === lvl;
                  const ring =
                    lvl === "high"
                      ? "bg-[#FB7185]/20 text-[#FB7185] border-[#FB7185]/50"
                      : lvl === "medium"
                      ? "bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/50"
                      : "bg-[#00D4B4]/20 text-[#00D4B4] border-[#00D4B4]/50";
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSeverity(lvl)}
                      className={`py-2 rounded-[10px] text-xs font-semibold capitalize border transition-all ${
                        active ? ring : "glass-subcard text-[#94A3B8] hover:text-white"
                      }`}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[11px] text-[#94A3B8] flex items-start gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#F59E0B]" />
                <span>{config.severityHelp[severity]}</span>
              </p>
            </div>

            {/* Attachment metadata */}
            <div>
              <label htmlFor="attachment" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
                {isStreet ? "Photo Evidence (optional)" : "Safe Evidence File (optional)"}
              </label>
              <label
                htmlFor="attachment"
                className="glass-subcard rounded-[12px] p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-white/25 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileUp className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <span className="text-xs text-[#CBD5E1] truncate">
                    {attachment
                      ? `${attachment.originalName} (${Math.round(attachment.sizeBytes / 1024)} KB)`
                      : isStreet
                      ? "Choose PNG, JPG, or WebP (max 5 MB)"
                      : "Screenshot, .eml, or .txt (max 5 MB)"}
                  </span>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-lg bg-white/10 text-white font-semibold shrink-0">
                  Browse
                </span>
                <input
                  id="attachment"
                  type="file"
                  accept={isStreet ? ".png,.jpg,.jpeg,.webp" : ".png,.jpg,.jpeg,.webp,.eml,.txt"}
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>

            {!isStreet && (
              <label className="flex items-center gap-2.5 text-xs text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={userActionTaken}
                  onChange={(e) => setUserActionTaken(e.target.checked)}
                  className="rounded border-white/20 bg-black/40 text-[#22D3EE]"
                />
                <span>I have already changed passwords or contacted my provider</span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-glossy-theme w-full py-3 rounded-[12px] text-sm disabled:opacity-50"
            >
              {submitting ? "Submitting…" : `Submit ${config.incidentNoun} Report`}
            </button>
          </form>
        </GlassPanel>
      </div>
    </div>
  );
}
