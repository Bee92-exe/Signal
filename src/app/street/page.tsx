import { getSessionUser } from "@/lib/auth";
import Link from "next/link";

export default async function StreetOverview() {
  const user = await getSessionUser();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="mt-1 text-[var(--text-secondary)]">
          StreetSignal — road and public-space hazard reporting.
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/street/report"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-control)] bg-[var(--accent)] text-white font-semibold text-sm hover:opacity-90 transition-opacity"
        >
          🚧 Report a Hazard
        </Link>
        <Link
          href="/street/my-reports"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-[var(--radius-control)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-semibold text-sm hover:bg-[var(--surface-page)] transition-colors"
        >
          My Reports
        </Link>
      </div>

      <p className="mt-10 text-sm text-[var(--text-secondary)]">
        More dashboard content coming in Phase 2.
      </p>
    </div>
  );
}
