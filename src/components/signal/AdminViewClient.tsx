"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings, Shield, Users } from "lucide-react";
import type { DomainConfig } from "@/domains/index";
import { apiFetch } from "@/lib/api";
import { GlassPanel } from "@/components/ui/GlassPrimitives";

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string | Date;
}

const ROLES = ["reporter", "reviewer", "responder", "admin"];

export default function AdminViewClient({
  config,
  viewerRole,
  viewerId,
  users,
}: {
  config: DomainConfig;
  viewerRole: string;
  viewerId: string;
  users: AdminUserRow[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function handleRoleChange(userId: string, role: string) {
    setBusyId(userId);
    setMessage("");
    try {
      const res = await apiFetch("/api/staff/users", {
        method: "PATCH",
        body: JSON.stringify({ userId, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error?.message ?? "Failed to update role.");
        return;
      }
      setMessage(`Updated ${data.user.name} to ${data.user.role}.`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <GlassPanel className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-[var(--accent)]" />
            {config.productName} Administration
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Shared RBAC directory and live domain configuration schema.
          </p>
        </div>
      </GlassPanel>

      {message && (
        <div className="glass-panel rounded-[12px] px-4 py-2.5 text-xs text-[var(--accent)] border-[var(--accent)]/35">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <GlassPanel className="lg:col-span-7 overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center gap-2">
            <Users className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold text-white">User Role Management</h2>
          </div>
          {viewerRole !== "admin" ? (
            <div className="p-6 text-xs text-[#94A3B8]">
              Admin permissions are required to modify user roles.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/8 text-[#94A3B8] uppercase text-[10px]">
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-3 font-medium text-white">{u.name}</td>
                      <td className="px-5 py-3 font-mono-ref text-[#94A3B8]">{u.email}</td>
                      <td className="px-5 py-3">
                        <select
                          disabled={busyId === u.id || u.id === viewerId}
                          value={u.role}
                          onChange={(e) => void handleRoleChange(u.id, e.target.value)}
                          className="glass-input px-2.5 py-1.5 rounded-lg text-xs capitalize disabled:opacity-50"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r} className="bg-[#161C26]">
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassPanel>

        <GlassPanel className="lg:col-span-5 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-sm font-semibold text-white">Active Domain Configuration</h2>
          </div>
          <div className="glass-subcard rounded-[12px] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#94A3B8]">Domain ID</span>
              <span className="font-mono-ref text-white">{config.domain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94A3B8]">Reference Prefix</span>
              <span className="font-mono-ref text-[var(--accent)]">{config.refPrefix}-XXXX</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94A3B8]">Theme Token</span>
              <span className="font-mono-ref text-white">{config.theme}</span>
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] font-semibold text-[#94A3B8] mb-2">
              Configured Categories ({config.categories.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {config.categories.map((c) => (
                <span
                  key={c.value}
                  className="px-2.5 py-1 rounded-full glass-subcard text-[11px] text-[#CBD5E1]"
                >
                  {c.label}
                </span>
              ))}
            </div>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
