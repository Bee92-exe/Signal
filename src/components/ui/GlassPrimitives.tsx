"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  HelpCircle,
  Inbox,
  ShieldAlert,
  UserCheck,
  XCircle,
} from "lucide-react";

export function GlassPanel({
  children,
  className = "",
  interactive = false,
}: {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`${
        interactive ? "glass-panel-interactive" : "glass-panel"
      } rounded-[18px] ${className}`}
    >
      {children}
    </div>
  );
}

const STATUS_META: Record<
  string,
  { label: string; color: string; bg: string; border: string; icon: React.ReactNode }
> = {
  NEW: {
    label: "New",
    color: "text-[#38BDF8]",
    bg: "bg-[#38BDF8]/12",
    border: "border-[#38BDF8]/30",
    icon: <Inbox className="w-3.5 h-3.5" />,
  },
  UNDER_REVIEW: {
    label: "Under Review",
    color: "text-[#F59E0B]",
    bg: "bg-[#F59E0B]/12",
    border: "border-[#F59E0B]/30",
    icon: <Eye className="w-3.5 h-3.5" />,
  },
  NEEDS_INFORMATION: {
    label: "Needs Info",
    color: "text-[#FB7185]",
    bg: "bg-[#FB7185]/12",
    border: "border-[#FB7185]/30",
    icon: <HelpCircle className="w-3.5 h-3.5" />,
  },
  INFORMATION_RECEIVED: {
    label: "Info Received",
    color: "text-[#22D3EE]",
    bg: "bg-[#22D3EE]/12",
    border: "border-[#22D3EE]/30",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  ASSIGNED: {
    label: "Assigned",
    color: "text-[#818CF8]",
    bg: "bg-[#6366F1]/15",
    border: "border-[#6366F1]/35",
    icon: <UserCheck className="w-3.5 h-3.5" />,
  },
  IN_PROGRESS: {
    label: "In Progress",
    color: "text-[#C084FC]",
    bg: "bg-[#C084FC]/14",
    border: "border-[#C084FC]/35",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  RESOLVED: {
    label: "Resolved",
    color: "text-[#10B981]",
    bg: "bg-[#10B981]/14",
    border: "border-[#10B981]/35",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  REJECTED: {
    label: "Not Accepted",
    color: "text-[#94A3B8]",
    bg: "bg-[#94A3B8]/12",
    border: "border-[#94A3B8]/25",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
  DUPLICATE: {
    label: "Duplicate",
    color: "text-[#94A3B8]",
    bg: "bg-[#94A3B8]/12",
    border: "border-[#94A3B8]/25",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

export function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? {
    label: status,
    color: "text-[#94A3B8]",
    bg: "bg-white/5",
    border: "border-white/10",
    icon: <Clock className="w-3.5 h-3.5" />,
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.bg} ${meta.border} ${meta.color}`}
    >
      {meta.icon}
      <span>{meta.label}</span>
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: string }) {
  const s = severity.toLowerCase();
  if (s === "high") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FB7185]/14 text-[#FB7185] border border-[#FB7185]/30">
        <span className="w-1.5 h-1.5 rounded-full bg-[#FB7185] shadow-[0_0_8px_#FB7185]" />
        High
      </span>
    );
  }
  if (s === "medium") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F59E0B]/14 text-[#F59E0B] border border-[#F59E0B]/30">
        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]" />
        Medium
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#00D4B4]/14 text-[#00D4B4] border border-[#00D4B4]/30">
      <span className="w-1.5 h-1.5 rounded-full bg-[#00D4B4] shadow-[0_0_8px_#00D4B4]" />
      Low
    </span>
  );
}

export function KpiRingCard({
  label,
  value,
  sublabel,
  percent,
  accentHex = "#00D4B4",
  onClick,
  active = false,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  percent: number;
  accentHex?: string;
  onClick?: () => void;
  active?: boolean;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 23;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  const Wrapper = onClick ? "button" : "div";

  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`glass-panel-interactive rounded-[18px] px-5 py-4 text-left w-full flex items-center justify-between gap-4 ${
        active ? "ring-2 ring-[var(--accent)] border-white/25" : ""
      }`}
    >
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-[0.08em] font-semibold text-[#94A3B8]">
          {label}
        </p>
        <p className="mt-1 text-3xl font-bold tracking-tight text-white tabular-nums">
          {value}
        </p>
        {sublabel && <p className="mt-1 text-xs text-[#94A3B8] truncate">{sublabel}</p>}
      </div>
      <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="5"
          />
          <circle
            cx="30"
            cy="30"
            r={r}
            fill="none"
            stroke={accentHex}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ filter: `drop-shadow(0 0 6px ${accentHex}88)` }}
          />
        </svg>
        <span className="absolute text-xs font-bold text-white tabular-nums">
          {Math.round(clamped)}%
        </span>
      </div>
    </Wrapper>
  );
}

export function CategoryBarChart({
  title,
  items,
  accentHex = "#00D4B4",
  secondaryHex = "#00A896",
}: {
  title: string;
  items: { label: string; count: number }[];
  accentHex?: string;
  secondaryHex?: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <GlassPanel className="p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8]">
          {title}
        </h3>
      </div>

      <div className="relative h-44 flex items-end gap-3 pt-4 pb-6 px-2 border-b border-dashed border-white/10">
        {/* Horizontal dashed reference lines */}
        <div className="pointer-events-none absolute inset-x-0 top-4 bottom-6 flex flex-col justify-between">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="border-t border-dashed border-white/8 w-full" />
          ))}
        </div>

        {items.map((item) => {
          const pct = Math.max(8, Math.round((item.count / max) * 100));
          return (
            <div
              key={item.label}
              className="relative z-10 flex-1 flex flex-col items-center justify-end h-full group"
            >
              <span className="text-[11px] font-semibold text-white mb-1.5 tabular-nums opacity-85 group-hover:opacity-100">
                {item.count}
              </span>
              <div
                className="w-full max-w-[26px] rounded-t-md transition-all duration-300 group-hover:brightness-110"
                style={{
                  height: `${pct}%`,
                  background: `linear-gradient(180deg, ${accentHex} 0%, ${secondaryHex} 100%)`,
                  boxShadow: `0 0 18px -2px ${accentHex}66, inset 0 1px 0 rgba(255,255,255,0.45)`,
                }}
              />
              <span className="absolute -bottom-6 text-[10px] text-[#94A3B8] truncate max-w-full text-center">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </GlassPanel>
  );
}

export function IntegrityArcGauge({
  score,
  metrics,
  accentHex = "#4F46E5",
  glowHex = "#22D3EE",
}: {
  score: number;
  metrics: { label: string; value: string }[];
  accentHex?: string;
  glowHex?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 58;
  const semiCirc = Math.PI * radius;
  const dashOffset = semiCirc - (clamped / 100) * semiCirc;

  return (
    <GlassPanel className="p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#22D3EE]" />
          <h3 className="text-sm font-semibold text-white">Triage Posture</h3>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center my-2">
        {metrics.map((m) => (
          <div key={m.label} className="glass-subcard rounded-[12px] py-2 px-1">
            <p className="text-base font-bold text-[#22D3EE] tabular-nums">{m.value}</p>
            <p className="text-[10px] uppercase tracking-wider text-[#94A3B8]">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="relative flex flex-col items-center justify-center pt-2 pb-1">
        <svg viewBox="0 0 150 90" className="w-48 h-28" aria-hidden="true">
          <defs>
            <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={accentHex} />
              <stop offset="100%" stopColor={glowHex} />
            </linearGradient>
          </defs>
          <path
            d="M 17 75 A 58 58 0 0 1 133 75"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 17 75 A 58 58 0 0 1 133 75"
            fill="none"
            stroke="url(#arcGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={semiCirc}
            strokeDashoffset={dashOffset}
            style={{ filter: `drop-shadow(0 0 10px ${glowHex}66)` }}
          />
        </svg>
        <div className="absolute bottom-3 text-center">
          <p className="text-3xl font-bold text-white tabular-nums">{clamped}%</p>
          <p className="text-[11px] text-[#94A3B8]">Triage Completion</p>
        </div>
      </div>
    </GlassPanel>
  );
}

export function TelemetryLineChart({
  title,
  series,
}: {
  title: string;
  series: { label: string; actual: number; baseline: number }[];
  callout?: string;
}) {
  const [hoverIdx, setHoverIdx] = useState<number>(Math.max(0, series.length - 1));
  const max = Math.max(10, ...series.flatMap((s) => [s.actual, s.baseline]));
  const w = 360;
  const h = 150;
  const padX = 16;
  const padY = 18;

  const toX = (i: number) =>
    padX + (i / Math.max(1, series.length - 1)) * (w - padX * 2);
  const toY = (v: number) => h - padY - (v / max) * (h - padY * 2);

  const actualPath = series
    .map((s, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(s.actual)}`)
    .join(" ");
  const baselinePath = series
    .map((s, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(s.baseline)}`)
    .join(" ");

  const areaPath = `${actualPath} L ${toX(series.length - 1)} ${h - padY} L ${toX(0)} ${h - padY} Z`;
  const active = series[hoverIdx] ?? series[0];

  return (
    <GlassPanel className="p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#6366F1]" />
          <h3 className="text-sm font-semibold text-white">{title}</h3>
        </div>
        {active && (
          <span className="text-xs font-mono-ref text-[#22D3EE]">
            {active.label}: {active.actual}
          </span>
        )}
      </div>

      <div className="relative my-2">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40 overflow-visible">
          <defs>
            <linearGradient id="cyberArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={padX}
              x2={w - padX}
              y1={padY + f * (h - padY * 2)}
              y2={padY + f * (h - padY * 2)}
              stroke="rgba(255,255,255,0.07)"
              strokeDasharray="3 4"
            />
          ))}
          <path d={areaPath} fill="url(#cyberArea)" />
          <path
            d={baselinePath}
            fill="none"
            stroke="#818CF8"
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0.7"
          />
          <path
            d={actualPath}
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2.5"
            style={{ filter: "drop-shadow(0 0 8px rgba(34,211,238,0.55))" }}
          />
          {series.map((s, i) => (
            <g key={s.label}>
              <circle
                cx={toX(i)}
                cy={toY(s.actual)}
                r={hoverIdx === i ? 5 : 3.5}
                fill={hoverIdx === i ? "#FFFFFF" : "#22D3EE"}
                stroke="#0E1219"
                strokeWidth="2"
                className="cursor-pointer"
                onMouseEnter={() => setHoverIdx(i)}
              />
            </g>
          ))}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#94A3B8] pt-2 border-t border-white/8">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 bg-[#22D3EE] rounded-full" /> Reported
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-0.5 bg-[#818CF8] rounded-full" /> Baseline
        </span>
      </div>
    </GlassPanel>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <GlassPanel className="p-10 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-white/6 border border-white/10 flex items-center justify-center text-[#94A3B8] mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1.5 text-sm text-[#94A3B8] max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </GlassPanel>
  );
}
