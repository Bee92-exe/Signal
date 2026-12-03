import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: "var(--surface-page)" }}>
      <div className="max-w-2xl w-full text-center mb-12">
        <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-3">Signal</h1>
        <p className="text-lg text-[var(--text-secondary)]">
          Unified incident reporting for safer communities — online and offline.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
        {/* StreetSignal */}
        <Link
          href="/street"
          data-theme="civic"
          className="group flex flex-col gap-3 p-8 rounded-[var(--radius-card)] bg-white border border-[var(--border-subtle)] shadow-sm hover:shadow-md hover:border-[var(--accent)] transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-2xl">
            🚧
          </div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)] group-hover:text-teal-700 transition-colors">
            StreetSignal
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Report road damage, flooding, streetlight faults, obstructions, and other public-space hazards.
          </p>
          <span className="mt-auto text-sm font-medium text-teal-600">
            Report a hazard →
          </span>
        </Link>

        {/* CyberSignal */}
        <Link
          href="/cyber"
          data-theme="security"
          className="group flex flex-col gap-3 p-8 rounded-[var(--radius-card)] bg-white border border-[var(--border-subtle)] shadow-sm hover:shadow-md hover:border-[var(--accent)] transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-cyan-50 flex items-center justify-center text-2xl">
            🔒
          </div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)] group-hover:text-cyan-700 transition-colors">
            CyberSignal
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Report phishing, suspicious links, impersonation, account compromise, and other digital threats.
          </p>
          <span className="mt-auto text-sm font-medium text-cyan-600">
            Report an incident →
          </span>
        </Link>
      </div>

      <p className="mt-12 text-xs text-[var(--text-secondary)]">
        Already have an account?{" "}
        <Link href="/login" className="underline hover:text-[var(--text-primary)]">
          Sign in
        </Link>
      </p>
    </main>
  );
}
