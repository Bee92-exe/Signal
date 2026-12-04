import type { DomainConfig } from "./index";

export const cyberConfig: DomainConfig = {
  domain: "cyber",
  basePath: "/cyber",
  productName: "CyberSignal",
  tagline: "Report suspicious digital activity safely and securely.",
  incidentNoun: "Incident",
  refPrefix: "CS",
  categories: [
    { value: "phishing", label: "Phishing" },
    { value: "suspicious_url", label: "Suspicious URL" },
    { value: "impersonation", label: "Impersonation" },
    { value: "attachment", label: "Suspicious Attachment" },
    { value: "account_security", label: "Account Security" },
    { value: "other", label: "Other" },
  ],
  severityHelp: {
    low: "Suspicious but no apparent harm done.",
    medium: "Potential data exposure or account risk; needs review.",
    high: "Active compromise or significant data at risk — report for urgent triage.",
  },
  extraFields: [
    {
      name: "sourcePlatform",
      label: "Source Platform",
      type: "select",
      required: true,
      options: ["Email", "SMS", "Social", "Website", "Other"],
    },
    {
      name: "senderOrSite",
      label: "Sender / Site (optional)",
      type: "text",
      required: false,
      help: "Displayed as plain text only — never clicked or resolved.",
    },
    {
      name: "observedAt",
      label: "When did you observe this?",
      type: "datetime",
      required: false,
    },
    {
      name: "evidence",
      label: "Evidence (optional)",
      type: "file",
      required: false,
      help: "Screenshot, .eml, or .txt only. Max 5 MB. Do NOT upload passwords, OTPs, recovery codes, or private keys.",
    },
    {
      name: "userActionTaken",
      label: "I have already changed passwords or contacted my provider",
      type: "checkbox",
      required: false,
    },
  ],
  nav: {
    reporter: [
      { label: "Overview", href: "/cyber", icon: "dashboard" },
      { label: "Report an Incident", href: "/cyber/report", icon: "plus" },
      { label: "Threat Feed", href: "/cyber/threat-feed", icon: "radar" },
      { label: "My Reports", href: "/cyber/my-reports", icon: "list" },
      { label: "Security Guidance", href: "/cyber/security-guidance", icon: "book" },
      { label: "Notifications", href: "/cyber/notifications", icon: "bell" },
    ],
    staff: [
      { label: "Triage Queue", href: "/cyber/staff/queue", icon: "shield" },
      { label: "Assignments", href: "/cyber/staff/assignments", icon: "check" },
      { label: "Analytics", href: "/cyber/staff/analytics", icon: "chart" },
      { label: "Administration", href: "/cyber/staff/admin", icon: "settings" },
    ],
  },
  theme: "security",
  safetyNotice:
    "Never include passwords, OTPs, recovery codes, or private keys in your report. All submitted text is stored as plain text and visible to staff.",
};
