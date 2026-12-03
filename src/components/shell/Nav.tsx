"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { NavItem } from "@/domains/index";

interface NavProps {
  productName: string;
  basePath: string;
  items: NavItem[];
  userName: string;
  role: string;
}

export default function Nav({ productName, basePath, items, userName, role }: NavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  return (
    <header className="bg-[var(--surface-card)] border-b border-[var(--border-subtle)] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href={basePath}
            className="font-semibold text-lg text-[var(--text-primary)] tracking-tight hover:opacity-80 transition-opacity"
          >
            {productName}
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-[var(--radius-control)] text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent,#2563EB)] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-page)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* User menu */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-sm font-medium text-[var(--text-primary)]">{userName}</span>
              <span className="text-xs text-[var(--text-secondary)] capitalize">{role}</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] hover:border-[var(--text-secondary)] transition-colors"
            >
              Sign out
            </button>
            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 rounded-[var(--radius-control)] text-[var(--text-secondary)] hover:bg-[var(--surface-page)]"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Toggle menu"
            >
              <span className="block w-5 h-0.5 bg-current mb-1" />
              <span className="block w-5 h-0.5 bg-current mb-1" />
              <span className="block w-5 h-0.5 bg-current" />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav className="md:hidden pb-4 flex flex-col gap-1" aria-label="Mobile navigation">
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`px-3 py-2 rounded-[var(--radius-control)] text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--accent,#2563EB)] text-white"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-page)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
