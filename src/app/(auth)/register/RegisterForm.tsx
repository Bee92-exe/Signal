"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { UserPlus } from "lucide-react";
import { apiFetch, sanitizeRedirectPath, setClientToken } from "@/lib/api";

export default function RegisterForm() {
  const params = useSearchParams();
  const redirect = sanitizeRedirectPath(params.get("redirect"), "/");
  const loginHref =
    redirect !== "/" ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login";
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          password: fd.get("password"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error?.message ?? "Registration failed.");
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
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#22D3EE] text-white flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)]">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Create account</h1>
            <p className="text-xs text-[#94A3B8]">Join Signal to report and track incidents</p>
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
            <label htmlFor="name" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Full name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="Your name"
              className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
            />
          </div>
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
              placeholder="you@domain.com"
              className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-[#CBD5E1] mb-1.5">
              Password <span className="font-normal text-[#94A3B8]">(min. 8 characters)</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="••••••••"
              className="glass-input w-full px-3.5 py-2.5 rounded-[10px] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-glossy-security w-full py-2.5 rounded-[10px] text-sm disabled:opacity-50"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-[#94A3B8]">
          <Link href={loginHref} className="text-[#22D3EE] font-medium hover:underline">
            Already have an account? Sign in
          </Link>
          <Link href="/" className="hover:text-white transition-colors">
            ← Back
          </Link>
        </div>
      </div>
    </div>
  );
}
