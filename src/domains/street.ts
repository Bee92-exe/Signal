import type { DomainConfig } from "./index";

export const streetConfig: DomainConfig = {
  domain: "street",
  basePath: "/street",
  productName: "StreetSignal",
  tagline: "Report road and public-space hazards in your community.",
  incidentNoun: "Hazard",
  refPrefix: "SS",
  categories: [
    { value: "road_damage", label: "Road Damage" },
    { value: "flooding", label: "Flooding" },
    { value: "streetlight", label: "Streetlight" },
    { value: "obstruction", label: "Obstruction" },
    { value: "unsafe_infrastructure", label: "Unsafe Infrastructure" },
    { value: "other", label: "Other" },
  ],
  severityHelp: {
    low: "Minor inconvenience, no immediate danger.",
    medium: "Affects safety or access; needs attention soon.",
    high: "Serious hazard — report to staff for urgent triage. This is NOT an emergency dispatch system; call 999/911 for life-threatening situations.",
  },
  extraFields: [
    {
      name: "locationText",
      label: "Location",
      type: "text",
      required: true,
      help: "Street address or landmark, e.g. '42 Oak Street near the bus stop'",
    },
    {
      name: "photo",
      label: "Photo (optional)",
      type: "file",
      required: false,
      help: "PNG, JPG, or WebP, max 5 MB.",
    },
  ],
  nav: {
    reporter: [
      { label: "Overview", href: "/street", icon: "dashboard" },
      { label: "Report a Hazard", href: "/street/report", icon: "plus" },
      { label: "Incident Map", href: "/street/map", icon: "map" },
      { label: "My Reports", href: "/street/my-reports", icon: "list" },
      { label: "Notifications", href: "/street/notifications", icon: "bell" },
    ],
    staff: [
      { label: "Review Queue", href: "/street/staff/queue", icon: "shield" },
      { label: "Assignments", href: "/street/staff/assignments", icon: "check" },
      { label: "Analytics", href: "/street/staff/analytics", icon: "chart" },
      { label: "Administration", href: "/street/staff/admin", icon: "settings" },
    ],
  },
  theme: "civic",
};
