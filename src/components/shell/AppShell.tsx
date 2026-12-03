"use client";

import { type DomainConfig } from "@/domains/index";
import Nav from "./Nav";

interface AppShellProps {
  domain: DomainConfig;
  role: string;
  userName: string;
  children: React.ReactNode;
}

export default function AppShell({ domain, role, userName, children }: AppShellProps) {
  const isStaff = ["reviewer", "responder", "admin"].includes(role);
  const navItems = isStaff
    ? [...domain.nav.reporter, ...domain.nav.staff]
    : domain.nav.reporter;

  return (
    <div data-theme={domain.theme} className="min-h-screen flex flex-col bg-[var(--surface-page)]">
      <Nav
        productName={domain.productName}
        basePath={domain.basePath}
        items={navItems}
        userName={userName}
        role={role}
      />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
