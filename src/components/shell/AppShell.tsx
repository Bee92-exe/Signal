"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type DomainConfig } from "@/domains/index";
import Nav, { renderNavIcon } from "./Nav";

interface AppShellProps {
  domain: DomainConfig;
  role: string;
  userName: string;
  unreadCount?: number;
  children: React.ReactNode;
}

export default function AppShell({
  domain,
  role,
  userName,
  unreadCount = 0,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const isStaff = ["reviewer", "responder", "admin"].includes(role);
  const staffItems = isStaff ? domain.nav.staff : [];
  const railItems = [...domain.nav.reporter, ...staffItems];

  function isActive(href: string) {
    if (href === domain.basePath) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div data-theme={domain.theme} className="min-h-screen flex flex-col signal-backdrop text-white">
      <Nav
        productName={domain.productName}
        domain={domain.domain}
        basePath={domain.basePath}
        reporterItems={domain.nav.reporter}
        staffItems={staffItems}
        userName={userName}
        role={role}
        unreadCount={unreadCount}
      />

      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        {/* Slim left icon rail on lg+ with floating glass tooltips */}
        <aside
          aria-label="Quick navigation rail"
          className="hidden lg:flex flex-col items-center gap-2 py-5 px-2.5 border-r border-white/8 bg-[#0E1219]/40 shrink-0 z-30"
        >
          {railItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                className={`group relative w-10 h-10 rounded-[12px] flex items-center justify-center transition-all ${
                  active
                    ? "bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/40 shadow-[0_0_16px_var(--accent-glow)]"
                    : "text-[#94A3B8] hover:text-white hover:bg-white/8 border border-transparent"
                }`}
              >
                {renderNavIcon(item.icon)}
                <span className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-full ml-3 px-2.5 py-1 rounded-lg bg-[#161C26]/95 border border-white/15 text-[11px] font-semibold text-white whitespace-nowrap shadow-xl z-50">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </aside>

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
