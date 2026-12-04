import Link from "next/link";
import { ArrowRight, MapPin, Shield } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import HomeSessionBar from "@/components/shell/HomeSessionBar";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getSessionUser();

  return (
    <main className="min-h-screen signal-backdrop flex flex-col items-center justify-center px-6 py-16">
      <div className="max-w-2xl w-full text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Incident command,{" "}
          <span className="bg-gradient-to-r from-[#00D4B4] via-[#22D3EE] to-[#818CF8] bg-clip-text text-transparent">
            online &amp; on the street.
          </span>
        </h1>
        <p className="text-base text-[#94A3B8] max-w-lg mx-auto leading-relaxed">
          Report public hazards or digital security incidents from one unified workspace.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">
        <Link
          href="/street"
          prefetch={Boolean(user)}
          data-theme="civic"
          className="glass-panel-interactive group rounded-[22px] p-7 flex flex-col justify-between gap-6"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#34F5D7] to-[#00A896] text-[#071A17] flex items-center justify-center shadow-[0_0_24px_rgba(0,212,180,0.42)] border border-white/30 mb-5">
              <MapPin className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white group-hover:text-[#00D4B4] transition-colors">
              StreetSignal
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
              Report road damage, flooding, streetlight faults, and public-space hazards with tactical mapping.
            </p>
          </div>

          <span className="text-sm font-semibold text-[#00D4B4] inline-flex items-center gap-1.5 pt-4 border-t border-white/10">
            Open StreetSignal
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/cyber"
          prefetch={Boolean(user)}
          data-theme="security"
          className="glass-panel-interactive group rounded-[22px] p-7 flex flex-col justify-between gap-6"
        >
          <div>
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6366F1] via-[#2563EB] to-[#22D3EE] text-white flex items-center justify-center shadow-[0_0_24px_rgba(34,211,238,0.38)] border border-white/30 mb-5">
              <Shield className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-white group-hover:text-[#22D3EE] transition-colors">
              CyberSignal
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8] leading-relaxed">
              Log phishing, suspicious links, and account threats with safe evidence handling and security triage.
            </p>
          </div>

          <span className="text-sm font-semibold text-[#22D3EE] inline-flex items-center gap-1.5 pt-4 border-t border-white/10">
            Open CyberSignal
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>

      {user ? (
        <HomeSessionBar userName={user.name} role={user.role} />
      ) : (
        <div className="mt-10 flex items-center gap-5 text-xs text-[#94A3B8]">
          <Link
            href="/login"
            className="glass-panel px-5 py-2.5 rounded-full text-white font-semibold hover:border-white/25 transition-colors"
          >
            Sign in
          </Link>
          <Link href="/register" className="hover:text-white transition-colors">
            Create account
          </Link>
        </div>
      )}
    </main>
  );
}
