import React from "react";
import Link from "next/link";
import { BookOpen, KeyRound, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPrimitives";

const GUIDES = [
  {
    icon: <Lock className="w-5 h-5 text-[#22D3EE]" />,
    title: "What Never to Upload",
    points: [
      "Never paste passwords, one-time passcodes (OTPs), MFA backup codes, or private keys.",
      "Redact bank account numbers, government IDs, and private personal documents before attaching screenshots.",
      "Paste suspicious URLs as plain text — CyberSignal never turns reported links into clickable anchors.",
    ],
  },
  {
    icon: <ShieldAlert className="w-5 h-5 text-[#F59E0B]" />,
    title: "Immediate Steps If You Clicked a Link",
    points: [
      "Disconnect or close the suspicious tab without entering credentials.",
      "Change your password immediately from a clean device and revoke active sessions.",
      "Enable hardware or authenticator-app MFA and notify your IT or account provider.",
    ],
  },
  {
    icon: <KeyRound className="w-5 h-5 text-[#818CF8]" />,
    title: "How Security Reviewers Use Your Report",
    points: [
      "Reviewers triage reports manually and may request extra non-sensitive context.",
      "Internal investigation notes remain private to authorized security staff.",
      "CyberSignal is a reporting and awareness tool — not an automated malware scanner.",
    ],
  },
];

export default function SecurityGuidanceView() {
  return (
    <div className="space-y-6 max-w-5xl">
      <GlassPanel className="px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#22D3EE]" />
            CyberSignal Security Guidance
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Best practices for safely reporting phishing, impersonation, and account threats.
          </p>
        </div>
        <Link href="/cyber/report" className="btn-glossy-security px-4 py-2 rounded-[10px] text-xs">
          Submit Safe Report
        </Link>
      </GlassPanel>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {GUIDES.map((g) => (
          <GlassPanel key={g.title} interactive className="p-6 space-y-4">
            <div className="w-10 h-10 rounded-xl glass-subcard flex items-center justify-center">
              {g.icon}
            </div>
            <h2 className="text-base font-bold text-white">{g.title}</h2>
            <ul className="space-y-2.5 text-xs text-[#CBD5E1] leading-relaxed">
              {g.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}
