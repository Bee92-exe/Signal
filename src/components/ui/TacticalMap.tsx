"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Crosshair,
  Flame,
  Layers,
  Lock,
  MapPin,
  Maximize2,
  Minus,
  Plus,
  Radio,
  RotateCcw,
  Shield,
  X,
} from "lucide-react";
import { SeverityBadge, StatusBadge } from "./GlassPrimitives";

export interface MapIncidentPoint {
  id: string;
  referenceCode: string;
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
  createdAt: string | Date;
}

type LayerMode = "incidents" | "heatmap" | "zones" | "all";

interface TacticalMapProps {
  incidents: MapIncidentPoint[];
  domain: "street" | "cyber";
  selectedId?: string | null;
  onSelectIncident?: (inc: MapIncidentPoint) => void;
  selectableLocation?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickLocation?: (coords: { lat: number; lng: number; label: string }) => void;
  heightClass?: string;
  showLayerTabs?: boolean;
  openPopoverOnPropSelect?: boolean;
}

const CYBER_NODE_POSITIONS = [
  { x: 20, y: 46 },
  { x: 38, y: 28 },
  { x: 64, y: 34 },
  { x: 34, y: 66 },
  { x: 64, y: 64 },
  { x: 78, y: 50 },
];

const STREET_FALLBACK_POSITIONS = [
  { x: 26, y: 36 },
  { x: 58, y: 30 },
  { x: 72, y: 56 },
  { x: 38, y: 64 },
  { x: 62, y: 68 },
  { x: 24, y: 62 },
];

function projectToPercent(
  lat?: number | null,
  lng?: number | null,
  fallbackIndex = 0,
  domain: "street" | "cyber" = "street"
) {
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    !Number.isNaN(lat) &&
    !Number.isNaN(lng)
  ) {
    const x = ((lng - 90.392) / (90.426 - 90.392)) * 70 + 15;
    const y = (1 - (lat - 23.77) / (23.795 - 23.77)) * 56 + 16;
    return {
      x: Math.max(12, Math.min(86, x)),
      y: Math.max(16, Math.min(72, y)),
    };
  }
  const presets = domain === "cyber" ? CYBER_NODE_POSITIONS : STREET_FALLBACK_POSITIONS;
  return presets[fallbackIndex % presets.length];
}

function unprojectFromPercent(xPct: number, yPct: number) {
  const lng = 90.392 + ((xPct - 15) / 70) * (90.426 - 90.392);
  const lat = 23.77 + (1 - (yPct - 16) / 56) * (23.795 - 23.77);
  return {
    lat: Number(lat.toFixed(5)),
    lng: Number(lng.toFixed(5)),
  };
}

const SEVERITY_COLORS: Record<string, string> = {
  high: "#FB7185",
  medium: "#F59E0B",
  low: "#00D4B4",
};

const STREET_ZONES = [
  { id: "sz1", name: "Westside Hub", x: 14, y: 44 },
  { id: "sz2", name: "Northgate", x: 46, y: 17 },
  { id: "sz3", name: "Mercy General", x: 82, y: 20 },
];

const CYBER_NODES = [
  { id: "cn1", name: "Edge WAF", x: 18, y: 18 },
  { id: "cn2", name: "Auth Core", x: 50, y: 48 },
  { id: "cn3", name: "Mail DMZ", x: 82, y: 18 },
];

export default function TacticalMap({
  incidents,
  domain,
  selectedId,
  onSelectIncident,
  selectableLocation = false,
  pickedCoords = null,
  onPickLocation,
  heightClass = "h-[430px]",
  showLayerTabs = true,
  openPopoverOnPropSelect = false,
}: TacticalMapProps) {
  const isStreet = domain === "street";
  const accent = isStreet ? "#00D4B4" : "#22D3EE";

  const [layer, setLayer] = useState<LayerMode>("all");
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [popoverState, setPopoverState] = useState<{
    id: string | null;
    forSelectedId: string | null | undefined;
  }>({
    id: openPopoverOnPropSelect && selectedId ? selectedId : null,
    forSelectedId: selectedId,
  });

  const popoverIncidentId =
    popoverState.forSelectedId === selectedId
      ? popoverState.id
      : openPopoverOnPropSelect && selectedId
      ? selectedId
      : null;

  function setPopoverIncidentId(nextId: string | null) {
    setPopoverState({ id: nextId, forSelectedId: selectedId });
  }

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    dragging: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0,
  });

  const activePopover = useMemo(() => {
    if (!popoverIncidentId) return null;
    return incidents.find((i) => i.id === popoverIncidentId) ?? null;
  }, [incidents, popoverIncidentId]);

  const zones = isStreet ? STREET_ZONES : CYBER_NODES;
  const invScale = Number((1 / Math.max(0.85, zoom)).toFixed(3));

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    dragRef.current = {
      dragging: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
      const maxPan = 160 * zoom;
      setPan({
        x: Math.max(-maxPan, Math.min(maxPan, dragRef.current.origPanX + dx)),
        y: Math.max(-maxPan, Math.min(maxPan, dragRef.current.origPanY + dy)),
      });
    }
  }

  function handlePointerUp() {
    dragRef.current.dragging = false;
  }

  function handleStageClick(e: React.MouseEvent<HTMLDivElement>) {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    if (!selectableLocation || !onPickLocation || !stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(10, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100));
    const coords = unprojectFromPercent(xPct, yPct);
    const sector = xPct < 50 ? "West" : "East";
    const band = yPct < 50 ? "North" : "South";
    onPickLocation({
      ...coords,
      label: `Demo Sector ${band}-${sector} (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
    });
  }

  function resetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  return (
    <div className="glass-panel rounded-[18px] overflow-hidden flex flex-col">
      {/* Top tactical bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-[#121722]/85">
        <div className="flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full animate-pulse"
            style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
          />
          <span className="text-xs font-semibold tracking-wide text-white">
            {isStreet ? "Incident Map" : "Threat Topography"}
          </span>
        </div>

        {showLayerTabs && (
          <div className="flex items-center gap-1 bg-black/35 p-1 rounded-[10px] border border-white/10">
            {(
              [
                { id: "incidents", label: "Incidents", icon: <MapPin className="w-3 h-3" /> },
                { id: "heatmap", label: "Heatmap", icon: <Flame className="w-3 h-3" /> },
                {
                  id: "zones",
                  label: isStreet ? "Safety Zones" : "Edge Nodes",
                  icon: <Shield className="w-3 h-3" />,
                },
                { id: "all", label: "All Data", icon: <Layers className="w-3 h-3" /> },
              ] as const
            ).map((tab) => {
              const active = layer === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLayer(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-[11px] font-semibold transition-all ${active
                    ? isStreet
                      ? "bg-[#00D4B4] text-[#071A17] shadow-[0_0_12px_rgba(0,212,180,0.4)]"
                      : "bg-gradient-to-r from-[#4F46E5] to-[#22D3EE] text-white shadow-[0_0_12px_rgba(34,211,238,0.35)]"
                    : "text-[#94A3B8] hover:text-white"
                    }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Viewport */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={handleStageClick}
        className={`relative w-full ${heightClass} min-h-[250px] overflow-hidden bg-[#0A0E16] select-none ${selectableLocation ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing"
          }`}
      >
        {/* Pannable & Zoomable Stage */}
        <div
          ref={stageRef}
          className="absolute inset-0 transition-transform duration-150 ease-out origin-center"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* Crisp CSS tactical grid */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.06) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          {/* Vector roads / cyber network mesh */}
          <svg
            viewBox="0 0 1000 600"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            {isStreet ? (
              <>
                <rect
                  x="70"
                  y="70"
                  width="320"
                  height="190"
                  rx="14"
                  fill="rgba(30,41,59,0.22)"
                  stroke="rgba(148,163,184,0.09)"
                />
                <rect
                  x="610"
                  y="210"
                  width="310"
                  height="230"
                  rx="14"
                  fill="rgba(30,41,59,0.2)"
                  stroke="rgba(148,163,184,0.09)"
                />
                <path
                  d="M -20 175 Q 280 145 520 195 T 1020 155"
                  fill="none"
                  stroke="rgba(148,163,184,0.2)"
                  strokeWidth="6"
                />
                <path
                  d="M -20 385 Q 340 420 650 350 T 1020 390"
                  fill="none"
                  stroke="rgba(148,163,184,0.2)"
                  strokeWidth="5"
                />
                <path
                  d="M 230 -10 Q 260 280 205 610"
                  fill="none"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="5"
                />
                <path
                  d="M 580 -10 Q 545 280 610 610"
                  fill="none"
                  stroke="rgba(148,163,184,0.2)"
                  strokeWidth="6"
                />
                <path
                  d="M 825 -10 L 805 610"
                  fill="none"
                  stroke="rgba(148,163,184,0.12)"
                  strokeWidth="4"
                />
                <path
                  d="M 10 475 C 140 445, 260 520, 385 595 L 10 595 Z"
                  fill="rgba(0, 212, 180, 0.06)"
                  stroke="rgba(0, 212, 180, 0.2)"
                />
              </>
            ) : (
              <>
                <circle
                  cx="500"
                  cy="290"
                  r="110"
                  fill="none"
                  stroke="rgba(34,211,238,0.14)"
                  strokeDasharray="6 6"
                />
                <circle
                  cx="500"
                  cy="290"
                  r="220"
                  fill="none"
                  stroke="rgba(99,102,241,0.16)"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="500"
                  cy="290"
                  r="330"
                  fill="none"
                  stroke="rgba(34,211,238,0.08)"
                />
                <line x1="200" y1="120" x2="500" y2="290" stroke="rgba(34,211,238,0.22)" strokeWidth="1.5" />
                <line x1="800" y1="120" x2="500" y2="290" stroke="rgba(99,102,241,0.25)" strokeWidth="1.5" />
                <line x1="200" y1="276" x2="500" y2="290" stroke="rgba(34,211,238,0.18)" strokeWidth="1.5" />
                <line x1="780" y1="300" x2="500" y2="290" stroke="rgba(251,113,133,0.2)" strokeWidth="1.5" />
              </>
            )}
          </svg>

          {/* True circular Heatmap blobs */}
          {(layer === "heatmap" || layer === "all") &&
            incidents.map((inc, idx) => {
              const pos = projectToPercent(inc.latitude, inc.longitude, idx, domain);
              const isHigh = inc.severity === "high";
              const isMed = inc.severity === "medium";
              const sizePx = isHigh ? 130 : isMed ? 105 : 88;
              const color = isHigh ? "251, 113, 133" : isMed ? "245, 158, 11" : "0, 212, 180";
              return (
                <div
                  key={`heat-${inc.id}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    width: `${sizePx}px`,
                    height: `${sizePx}px`,
                    background: `radial-gradient(circle, rgba(${color}, 0.36) 0%, rgba(${color}, 0.12) 48%, rgba(${color}, 0) 74%)`,
                  }}
                />
              );
            })}

          {/* Safety Zones / Edge Nodes */}
          {(layer === "zones" || layer === "all") &&
            zones.map((z) => (
              <div
                key={z.id}
                style={{
                  left: `${z.x}%`,
                  top: `${z.y}%`,
                  transform: `translate(-50%, -50%) scale(${invScale})`,
                }}
                className="group/zone absolute z-[5]"
                title={z.name}
              >
                <div className="relative flex items-center justify-center">
                  <div className="w-6 h-6 rounded-full bg-[#38BDF8]/18 border border-[#38BDF8]/55 flex items-center justify-center shadow-[0_0_14px_rgba(56,189,248,0.4)]">
                    <Shield className="w-3 h-3 text-[#38BDF8]" />
                  </div>
                  <span
                    className={`pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1 px-2 py-0.5 rounded bg-[#0E131D]/90 border border-white/12 text-[10px] font-medium text-[#BAE6FD] whitespace-nowrap transition-opacity ${
                      layer === "zones" ? "opacity-100" : "opacity-0 group-hover/zone:opacity-100"
                    }`}
                  >
                    {z.name}
                  </span>
                </div>
              </div>
            ))}

          {/* Incident Pins */}
          {(layer === "incidents" || layer === "all") &&
            incidents.map((inc, idx) => {
              const pos = projectToPercent(inc.latitude, inc.longitude, idx, domain);
              const color = SEVERITY_COLORS[inc.severity] ?? accent;
              const isSelected = selectedId === inc.id || activePopover?.id === inc.id;

              return (
                <button
                  key={inc.id}
                  type="button"
                  title={`${inc.referenceCode}: ${inc.title}`}
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setPopoverIncidentId(inc.id);
                    onSelectIncident?.(inc);
                  }}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: `translate(-50%, -50%) scale(${invScale})`,
                  }}
                  className={`absolute group focus:outline-none ${isSelected ? "z-20" : "z-10 hover:z-30"
                    }`}
                  aria-label={`${inc.referenceCode} ${inc.title}`}
                >
                  <div className="relative flex items-center justify-center">
                    {inc.severity === "high" && (
                      <span
                        className="absolute w-9 h-9 rounded-full animate-beacon"
                        style={{ backgroundColor: `${color}55` }}
                      />
                    )}
                    <span
                      className={`relative w-7 h-7 rounded-full flex items-center justify-center border-2 transition-transform duration-150 ${isSelected
                        ? "scale-125 border-white ring-2 ring-white/40"
                        : "border-white/80 group-hover:scale-110"
                        }`}
                      style={{
                        backgroundColor: color,
                        boxShadow: `0 0 18px ${color}B3`,
                      }}
                    >
                      {isStreet ? (
                        <MapPin className="w-3.5 h-3.5 text-[#081018]" />
                      ) : (
                        <Radio className="w-3.5 h-3.5 text-[#081018]" />
                      )}
                    </span>
                    <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-1.5 py-0.5 rounded bg-[#0E131D]/92 border border-white/14 text-[10px] font-mono-ref text-white whitespace-nowrap shadow-md">
                      {inc.referenceCode}
                    </span>
                  </div>
                </button>
              );
            })}

          {/* Picked location pin */}
          {selectableLocation && pickedCoords && (
            <div
              style={{
                left: `${projectToPercent(pickedCoords.lat, pickedCoords.lng, 0, "street").x}%`,
                top: `${projectToPercent(pickedCoords.lat, pickedCoords.lng, 0, "street").y}%`,
                transform: `translate(-50%, -50%) scale(${invScale})`,
              }}
              className="absolute z-20 pointer-events-none"
            >
              <div className="relative flex items-center justify-center">
                <div className="w-8 h-8 rounded-full bg-[#00D4B4] border-2 border-white flex items-center justify-center shadow-[0_0_22px_#00D4B4]">
                  <Crosshair className="w-4 h-4 text-[#071A17]" />
                </div>
                <span className="absolute top-full left-1/2 -translate-x-1/2 mt-1.5 px-2 py-0.5 rounded bg-[#00D4B4] text-[#071A17] text-[10px] font-bold whitespace-nowrap shadow">
                  Selected Pin
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Selectable hint */}
        {selectableLocation && (
          <div className="absolute top-3 left-3 z-20 glass-panel rounded-full px-3 py-1.5 text-[11px] text-[#00D4B4] font-medium flex items-center gap-1.5 pointer-events-none">
            <Crosshair className="w-3.5 h-3.5" />
            Click map to drop pin · Drag to pan
          </div>
        )}

        {/* Compact Floating Risk Legend */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-3 z-20 glass-panel rounded-[12px] px-3 py-1.5 text-[11px] flex items-center gap-3"
        >
          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
            <span className="w-2 h-2 rounded-full bg-[#FB7185] shadow-[0_0_8px_#FB7185]" />
            High
          </span>
          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
            <span className="w-2 h-2 rounded-full bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]" />
            Med
          </span>
          <span className="flex items-center gap-1.5 text-[#E2E8F0]">
            <span className="w-2 h-2 rounded-full bg-[#00D4B4] shadow-[0_0_8px_#00D4B4]" />
            Low
          </span>
        </div>

        {/* Floating Zoom & Pan Reset Controls */}
        <div
          className="absolute bottom-3 right-3 z-20 flex items-center gap-0.5 glass-panel rounded-[12px] p-1"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Zoom out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-1.5 text-[10px] font-mono-ref text-[#94A3B8] tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Zoom in"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetView}
            className="p-1.5 rounded-lg text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Reset map view"
            title="Reset zoom & pan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Dismissible Floating Incident Popover */}
        {activePopover && !selectableLocation && (
          <div
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="absolute top-3 right-3 z-30 w-[calc(100%-24px)] max-w-[276px] max-h-[calc(100%-58px)] overflow-y-auto glass-panel rounded-[16px] p-3.5 border border-white/22 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono-ref text-xs text-[var(--accent)] font-semibold">
                  {activePopover.referenceCode}
                </span>
                <h4 className="text-sm font-semibold text-white mt-0.5 leading-snug">
                  {activePopover.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPopoverIncidentId(null)}
                className="p-1 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/10 shrink-0"
                aria-label="Close popup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-1.5 text-xs text-[#CBD5E1] line-clamp-2">
              {activePopover.description}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <SeverityBadge severity={activePopover.severity} />
              <StatusBadge status={activePopover.status} />
            </div>

            {isStreet && activePopover.locationText && (
              <p className="mt-2 text-[11px] text-[#94A3B8] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#00D4B4]" />
                <span className="truncate">{activePopover.locationText}</span>
              </p>
            )}

            {!isStreet && (
              <p className="mt-2 text-[11px] text-[#94A3B8] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0 text-[#22D3EE]" />
                <span className="truncate font-mono-ref">
                  {activePopover.sourcePlatform ?? "Digital"}
                  {activePopover.senderOrSite ? ` · ${activePopover.senderOrSite}` : ""}
                </span>
              </p>
            )}

            <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between">
              <span className="text-[11px] text-[#94A3B8]">
                {new Date(activePopover.createdAt).toLocaleDateString()}
              </span>
              <Link
                href={`/${domain}/incidents/${activePopover.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Open detail <Maximize2 className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
