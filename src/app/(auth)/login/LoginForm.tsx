"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { apiFetch, sanitizeRedirectPath, setClientToken } from "@/lib/api";

export default function LoginForm() {
  const params = useSearchParams();
  const rawRedirect = params.get("redirect");
  const redirect = sanitizeRedirectPath(rawRedirect, "/");
  const registerHref =
    redirect !== "/" ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message ?? "Login failed.");
        return;
      }
      if (!data.token) {
        setError("Authentication token missing from server response.");
        return;
      }
      setClientToken(data.token);
      window.location.assign(redirect);
    } catch {
      setError("Could not reach the Signal backend server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="glass-panel rounded-[22px] p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#00D4B4] to-[#22D3EE] text-[#071A17] flex items-center justify-center shadow-[0_0_20px_rgba(0,212,180,0.4)]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Sign in to Signal</h1>
            <p className="text-xs text-[#94A3B8]">Access StreetSignal &amp; CyberSignal</p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 text-xs text-[#FB7185] bg-[#FB7185]/12 border border-[#FB7185]/30 rounded-[10px] px-3 py-2.5"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-glossy-civic w-full py-2.5 rounded-[10px] text-sm disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs text-[#94A3B8]">
          <Link href={registerHref} className="text-[#00D4B4] font-medium hover:underline">
            Create account
          </Link>
          <Link href="/" className="hover:text-white transition-colors">
            ← Back to Signal
          </Link>
        </div>
      </div>
    </div>
  );
}
