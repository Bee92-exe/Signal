---
inclusion: fileMatch
fileMatchPattern: "src/domains/**"
---
# Domain Config (the reuse story — keep this clean)

```ts
export type SignalDomain = "street" | "cyber";
export interface DomainField { name: string; label: string; type: "text"|"textarea"|"select"|"datetime"|"checkbox"|"file"; required?: boolean; options?: string[]; help?: string }
export interface DomainConfig {
  domain: SignalDomain; basePath: "/street" | "/cyber";
  productName: string; tagline: string; incidentNoun: string; refPrefix: "SS" | "CS";
  categories: { value: string; label: string }[];
  severityHelp: Record<"low"|"medium"|"high", string>;   // plain language, no emergency claims
  extraFields: DomainField[];       // domain-specific form fields rendered by shared IncidentForm
  nav: { reporter: NavItem[]; staff: NavItem[] };
  theme: "civic" | "security";
  safetyNotice?: string;            // cyber: never upload passwords/OTPs/keys
}
```
- Street categories: Road Damage, Flooding, Streetlight, Obstruction, Unsafe Infrastructure, Other. Extra fields: locationText (required), optional photo.
- Cyber categories: Phishing, Suspicious URL, Impersonation, Attachment, Account Security, Other. Extra fields: sourcePlatform (Email/SMS/Social/Website/Other), senderOrSite, observedAt, evidence, userActionTaken.
- Shared code reads config by domain; server validates incoming fields against the same config (Zod schema built from it).
- Adding a third domain must need only: a new config file + route folder + (optional) evidence panel.
