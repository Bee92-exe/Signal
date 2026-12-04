"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  ListChecks,
  LogOut,
  MapPin,
  Menu,
  Plus,
  Radar,
  Settings,
  Shield,
  ShieldAlert,
  X,
} from "lucide-react";
import type { NavItem } from "@/domains/index";
import { apiFetch, clearClientToken } from "@/lib/api";

interface NavProps {
  productName: string;
  domain: "street" | "cyber";
  basePath: string;
  reporterItems: NavItem[];
  staffItems: NavItem[];
  userName: string;
  role: string;
  unreadCount: number;
}

export function renderNavIcon(icon?: string) {
  const cls = "w-4 h-4 shrink-0";
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className={cls} />;
    case "plus":
      return <Plus className={cls} />;
    case "map":
      return <MapPin className={cls} />;
    case "radar":
      return <Radar className={cls} />;
    case "list":
      return <ListChecks className={cls} />;
    case "book":
      return <BookOpen className={cls} />;
    case "bell":
      return <Bell className={cls} />;
    case "shield":
      return <ShieldAlert className={cls} />;
    case "check":
      return <CheckSquare className={cls} />;
    case "chart":
      return <BarChart3 className={cls} />;
    case "settings":
      return <Settings className={cls} />;
    default:
      return <Activity className={cls} />;
  }
}

export default function Nav({
  productName,
  domain,
  basePath,
  reporterItems,
  staffItems,
  userName,
  role,
  unreadCount,
}: NavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const allItems = [...reporterItems, ...staffItems];
  const isCivic = domain === "street";

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    clearClientToken();
    router.replace("/");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === basePath) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#10151F]/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand + Switcher */}
          <div className="flex items-center gap-3">
            <Link
              href={basePath}
              className="flex items-center gap-2.5 group"
            >
              <div
                className={`w-9 h-9 rounded-[11px] flex items-center justify-center border border-white/25 shadow-lg ${
                  isCivic
                    ? "bg-gradient-to-br from-[#2EF2D4] to-[#00A896] text-[#071A17]"
                    : "bg-gradient-to-br from-[#6366F1] to-[#22D3EE] text-white"
                }`}
              >
                {isCivic ? <MapPin className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
              </div>
              <div className="leading-tight">
                <span className="font-bold text-base tracking-tight text-white block">
                  {productName}
                </span>
                <span className="text-[10px] uppercase tracking-[0.1em] text-[#94A3B8] hidden sm:block">
                  {isCivic ? "Civic Command" : "Security Ops"}
                </span>
              </div>
            </Link>

            {/* Quick Domain Switcher */}
            <div className="hidden lg:flex items-center p-0.5 rounded-full bg-black/35 border border-white/10 ml-2">
              <Link
                href="/street"
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                  isCivic
                    ? "bg-[#00D4B4] text-[#071A17] shadow-[0_0_12px_rgba(0,212,180,0.4)]"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                StreetSignal
              </Link>
              <Link
                href="/cyber"
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all ${
                  !isCivic
                    ? "bg-gradient-to-r from-[#4F46E5] to-[#22D3EE] text-white shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                    : "text-[#94A3B8] hover:text-white"
                }`}
              >
                CyberSignal
              </Link>
            </div>
          </div>

          {/* Primary Top Tabs (concise core tabs so header never wraps at 1280px; full set in left rail) */}
          <nav className="hidden xl:flex items-center gap-1 min-w-0" aria-label="Main navigation">
            {reporterItems
              .filter(
                (item) =>
                  !item.href.endsWith("/notifications") &&
                  !item.href.endsWith("/report") &&
                  !item.href.endsWith("/security-guidance")
              )
              .map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap transition-all ${
                      active
                        ? "bg-white/12 text-white border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "text-[#94A3B8] hover:text-white hover:bg-white/6 border border-transparent"
                    }`}
                  >
                    {renderNavIcon(item.icon)}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            {staffItems.length > 0 && (
              <span className="mx-1 h-4 w-px bg-white/12 shrink-0" aria-hidden="true" />
            )}
            {staffItems
              .filter((item) => !item.href.endsWith("/assignments"))
              .map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-xs font-semibold whitespace-nowrap transition-all ${
                      active
                        ? "bg-[var(--accent)]/18 text-[var(--accent)] border border-[var(--accent)]/35"
                        : "text-[#94A3B8] hover:text-white hover:bg-white/6 border border-transparent"
                    }`}
                  >
                    {renderNavIcon(item.icon)}
                    <span>
                      {item.label === "Administration"
                        ? "Admin"
                        : item.label === "Review Queue"
                        ? "Queue"
                        : item.label === "Triage Queue"
                        ? "Triage"
                        : item.label}
                    </span>
                  </Link>
                );
              })}
          </nav>

          {/* Right controls */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={`${basePath}/notifications`}
              className="relative p-2 rounded-[10px] bg-white/5 border border-white/10 text-[#CBD5E1] hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FB7185] text-white text-[10px] font-bold flex items-center justify-center shadow-[0_0_10px_#FB7185]">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              href={`${basePath}/report`}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs whitespace-nowrap ${
                isCivic ? "btn-glossy-civic" : "btn-glossy-security"
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isCivic ? "Report Hazard" : "New Report"}</span>
            </Link>

            <div className="hidden sm:flex items-center gap-2.5 pl-2.5 border-l border-white/10">
              <div className="text-right leading-tight whitespace-nowrap">
                <p className="text-xs font-semibold text-white">{userName}</p>
                <p className="text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                  {role}
                </p>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-2 rounded-[10px] bg-white/5 border border-white/10 text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              className="xl:hidden p-2 rounded-[10px] bg-white/5 border border-white/10 text-[#CBD5E1] hover:text-white"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Tablet/Mobile Drawer */}
        {menuOpen && (
          <nav className="xl:hidden pb-4 pt-2 border-t border-white/10 flex flex-col gap-1" aria-label="Mobile navigation">
            <div className="flex items-center gap-2 mb-2 px-1">
              <Link
                href="/street"
                onClick={() => setMenuOpen(false)}
                className={`flex-1 text-center py-1.5 rounded-lg text-xs font-semibold ${
                  isCivic ? "bg-[#00D4B4] text-[#071A17]" : "bg-white/5 text-[#94A3B8]"
                }`}
              >
                StreetSignal
              </Link>
              <Link
                href="/cyber"
                onClick={() => setMenuOpen(false)}
                className={`flex-1 text-center py-1.5 rounded-lg text-xs font-semibold ${
                  !isCivic ? "bg-gradient-to-r from-[#4F46E5] to-[#22D3EE] text-white" : "bg-white/5 text-[#94A3B8]"
                }`}
              >
                CyberSignal
              </Link>
            </div>
            {allItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-xs font-semibold ${
                    active
                      ? "bg-white/12 text-white border border-white/15"
                      : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {renderNavIcon(item.icon)}
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              onClick={handleLogout}
              className="mt-2 flex items-center gap-2 px-3 py-2 rounded-[10px] text-xs font-semibold text-[#FB7185] bg-[#FB7185]/10 border border-[#FB7185]/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out ({userName})</span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
