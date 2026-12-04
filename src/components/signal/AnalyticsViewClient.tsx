"use client";

import React from "react";
import { BarChart3, CheckCircle2, Clock, ShieldAlert } from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import {
  CategoryBarChart,
  GlassPanel,
  KpiRingCard,
} from "@/components/ui/GlassPrimitives";

interface AnalyticsProps {
  config: DomainConfig;
  analytics: {
    total: number;
    isDemoHeavy: boolean;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byCategory: Record<string, number>;
    bySource: Record<string, number>;
    resolvedCount: number;
    avgResolutionHours: number | null;
  };
}

export default function AnalyticsViewClient({ config, analytics }: AnalyticsProps) {
  const isStreet = config.domain === "street";
  const accent = isStreet ? "#00D4B4" : "#22D3EE";
  const secondary = isStreet ? "#00A896" : "#4F46E5";

  const SHORT_CAT: Record<string, string> = {
    road_damage: "Road",
    flooding: "Flood",
    streetlight: "Light",
    obstruction: "Blocked",
    unsafe_infrastructure: "Infra",
    other: "Other",
    phishing: "Phishing",
    suspicious_url: "URLs",
    impersonation: "Impers.",
    attachment: "Attach.",
    account_security: "Account",
  };
  const categoryItems = config.categories.map((c) => ({
    label: SHORT_CAT[c.value] ?? c.label.split(" ")[0],
    count: analytics.byCategory[c.value] ?? 0,
  }));

  const sourceItems = Object.entries(analytics.bySource).map(([label, count]) => ({
    label,
    count,
  }));

  const total = Math.max(1, analytics.total);
  const highCount = analytics.bySeverity.high ?? 0;
  const activeCount =
    analytics.total -
    (analytics.byStatus.RESOLVED ?? 0) -
    (analytics.byStatus.REJECTED ?? 0) -
    (analytics.byStatus.DUPLICATE ?? 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 px-1">
        <div>
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-[var(--accent)]" />
            <h1 className="text-2xl font-bold text-white">
              {config.productName} Analytics
            </h1>
            {analytics.isDemoHeavy && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30 font-semibold">
                Demo
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiRingCard
          label="Total Logged"
          value={analytics.total}
          sublabel="All recorded incidents"
          percent={100}
          accentHex={accent}
        />
        <KpiRingCard
          label="High Severity"
          value={highCount}
          sublabel="Priority triage share"
          percent={(highCount / total) * 100}
          accentHex="#FB7185"
        />
        <KpiRingCard
          label="Active Open"
          value={activeCount}
          sublabel="Not yet resolved/closed"
          percent={(activeCount / total) * 100}
          accentHex="#F59E0B"
        />
        <KpiRingCard
          label="Resolved"
          value={analytics.resolvedCount}
          sublabel={
            analytics.avgResolutionHours !== null
              ? `Avg ~${analytics.avgResolutionHours}h (demo)`
              : "Insufficient resolved data"
          }
          percent={(analytics.resolvedCount / total) * 100}
          accentHex="#10B981"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <CategoryBarChart
          title={isStreet ? "Reports by Hazard Category" : "Reports by Incident Type"}
          items={categoryItems}
          accentHex={accent}
          secondaryHex={secondary}
        />

        {!isStreet && sourceItems.length > 0 ? (
          <CategoryBarChart
            title="Reports by Source Platform"
            items={sourceItems}
            accentHex="#22D3EE"
            secondaryHex="#4F46E5"
          />
        ) : (
          <GlassPanel className="p-5 flex flex-col justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#94A3B8] mb-4">
              Lifecycle Distribution
            </h3>
            <div className="space-y-3">
              {Object.entries(analytics.byStatus).map(([status, count]) => {
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={status} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-white font-medium">{status.replace(/_/g, " ")}</span>
                      <span className="text-[#94A3B8] tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${accent}, ${secondary})`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassPanel>
        )}
      </div>

      {/* Severity summary footer */}
      <GlassPanel className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-subcard rounded-[12px] p-4 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-[#FB7185]" />
          <div>
            <p className="text-xs text-[#94A3B8]">High Severity</p>
            <p className="text-lg font-bold text-white tabular-nums">{highCount}</p>
          </div>
        </div>
        <div className="glass-subcard rounded-[12px] p-4 flex items-center gap-3">
          <Clock className="w-5 h-5 text-[#F59E0B]" />
          <div>
            <p className="text-xs text-[#94A3B8]">Medium Severity</p>
            <p className="text-lg font-bold text-white tabular-nums">
              {analytics.bySeverity.medium ?? 0}
            </p>
          </div>
        </div>
        <div className="glass-subcard rounded-[12px] p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#00D4B4]" />
          <div>
            <p className="text-xs text-[#94A3B8]">Low Severity</p>
            <p className="text-lg font-bold text-white tabular-nums">
              {analytics.bySeverity.low ?? 0}
            </p>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
