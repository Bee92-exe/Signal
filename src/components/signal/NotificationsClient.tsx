"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Check, CheckCheck } from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import { apiFetch } from "@/lib/api";
import { EmptyState, GlassPanel } from "@/components/ui/GlassPrimitives";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  readAt: string | Date | null;
  createdAt: string | Date;
  incident?: {
    id: string;
    referenceCode: string;
    domain: string;
    status: string;
  } | null;
}

export default function NotificationsClient({
  notifications,
}: {
  config?: DomainConfig;
  notifications: NotificationItem[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  async function markRead(id?: string) {
    setBusy(true);
    try {
      await apiFetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify(id ? { id } : {}),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <GlassPanel className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-[var(--accent)]" />
            Notifications
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            {unreadCount} unread updates across your Signal reports.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void markRead()}
            className="glass-subcard px-4 py-2 rounded-[10px] text-xs font-semibold text-[var(--accent)] hover:border-[var(--accent)]/40 inline-flex items-center gap-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All Read
          </button>
        )}
      </GlassPanel>

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="No notifications yet"
          description="Status changes, assignments, and requests for more information will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const unread = !n.readAt;
            return (
              <GlassPanel
                key={n.id}
                className={`p-4 flex flex-wrap items-start justify-between gap-4 ${
                  unread ? "border-[var(--accent)]/40" : "opacity-80"
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {unread && (
                      <span className="w-2 h-2 rounded-full bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]" />
                    )}
                    <h2 className="text-sm font-semibold text-white">{n.title}</h2>
                    {n.incident && (
                      <span className="font-mono-ref text-[11px] px-2 py-0.5 rounded bg-white/8 text-[var(--accent)]">
                        {n.incident.referenceCode}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#CBD5E1]">{n.body}</p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {n.incident && (
                    <Link
                      href={`/${n.incident.domain}/incidents/${n.incident.id}`}
                      className="px-3 py-1.5 rounded-[10px] glass-subcard text-xs font-semibold text-white hover:border-white/25"
                    >
                      Open
                    </Link>
                  )}
                  {unread && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void markRead(n.id)}
                      className="p-2 rounded-[10px] glass-subcard text-[var(--accent)] hover:border-[var(--accent)]/40"
                      title="Mark read"
                      aria-label="Mark notification as read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </GlassPanel>
            );
          })}
        </div>
      )}
    </div>
  );
}
