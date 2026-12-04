"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { apiFetch, clearClientToken } from "@/lib/api";

interface HomeSessionBarProps {
  userName: string;
  role: string;
}

export default function HomeSessionBar({ userName, role }: HomeSessionBarProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    clearClientToken();
    router.refresh();
    setSigningOut(false);
  }

  return (
    <div className="mt-10 glass-panel px-4 py-2 rounded-full flex items-center gap-3 text-xs">
      <span className="text-[#CBD5E1]">
        Signed in as <span className="font-semibold text-white">{userName}</span>
      </span>
      <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] uppercase tracking-wider font-semibold text-[#00D4B4]">
        {role}
      </span>
      <button
        type="button"
        onClick={handleLogout}
        disabled={signingOut}
        className="inline-flex items-center gap-1.5 pl-2.5 border-l border-white/15 text-[#94A3B8] hover:text-white transition-colors disabled:opacity-50"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span>{signingOut ? "Signing out…" : "Sign out"}</span>
      </button>
    </div>
  );
}
